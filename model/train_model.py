# =============================================================================
# Real vs Fake Image Classifier — Transfer Learning with ViT
# =============================================================================
# Base Model:  google/vit-base-patch16-224
# Dataset:     CIFAKE (Real and AI-Generated Synthetic Images)
# Framework:   HuggingFace Transformers + Trainer API
# Platform:    Kaggle Notebook (GPU T4)
# =============================================================================
#
# SETUP (run this cell first):
# !pip install -q transformers datasets evaluate accelerate
#
# Also add your HF token as a Kaggle Secret:
# Add-ons → Secrets → HF_TOKEN → paste your token
# =============================================================================

# ── Cell 1: Imports & Config ─────────────────────────────────────────────────

import os
import numpy as np
import torch
from datasets import load_dataset, DatasetDict
from transformers import (
    ViTImageProcessor,
    ViTForImageClassification,
    TrainingArguments,
    Trainer,
)
import evaluate
from huggingface_hub import login

# ── Login to HuggingFace Hub ─────────────────────────────────────────────────
# On Kaggle: Add-ons → Secrets → add HF_TOKEN
from kaggle_secrets import UserSecretsClient
secrets = UserSecretsClient()
HF_TOKEN = secrets.get_secret("HF_TOKEN")
login(token=HF_TOKEN)

# ── Config ───────────────────────────────────────────────────────────────────

BASE_MODEL = "google/vit-base-patch16-224"
HUB_MODEL_ID = "real-vs-fake-vit-classifier"  # change to YOUR_USERNAME/real-vs-fake-vit-classifier
NUM_EPOCHS = 3
BATCH_SIZE = 32
LEARNING_RATE = 2e-5
MAX_TRAIN_SAMPLES = 40000   # use subset for faster training (full = 100k)
MAX_EVAL_SAMPLES = 10000

LABEL2ID = {"REAL": 0, "FAKE": 1}
ID2LABEL = {0: "REAL", 1: "FAKE"}


# ── Cell 2: Load & Prepare Dataset ──────────────────────────────────────────

print("Loading CIFAKE dataset...")

# The CIFAKE dataset on Kaggle is at:
# /kaggle/input/cifake-real-and-ai-generated-synthetic-images/
DATA_DIR = "/kaggle/input/cifake-real-and-ai-generated-synthetic-images"

dataset = load_dataset(
    "imagefolder",
    data_dir=DATA_DIR,
    split=None,
)

# If the dataset comes as a single split, create train/test
if isinstance(dataset, DatasetDict):
    if "train" in dataset and "test" in dataset:
        train_ds = dataset["train"]
        eval_ds = dataset["test"]
    else:
        # Split whatever we have
        split = list(dataset.values())[0].train_test_split(test_size=0.2, seed=42)
        train_ds = split["train"]
        eval_ds = split["test"]
else:
    split = dataset.train_test_split(test_size=0.2, seed=42)
    train_ds = split["train"]
    eval_ds = split["test"]

# Subsample for faster training
if MAX_TRAIN_SAMPLES and len(train_ds) > MAX_TRAIN_SAMPLES:
    train_ds = train_ds.shuffle(seed=42).select(range(MAX_TRAIN_SAMPLES))
if MAX_EVAL_SAMPLES and len(eval_ds) > MAX_EVAL_SAMPLES:
    eval_ds = eval_ds.shuffle(seed=42).select(range(MAX_EVAL_SAMPLES))

print(f"Train samples: {len(train_ds)}")
print(f"Eval samples:  {len(eval_ds)}")
print(f"Labels:        {train_ds.features['label'].names}")


# ── Cell 3: Image Preprocessing ─────────────────────────────────────────────

processor = ViTImageProcessor.from_pretrained(BASE_MODEL)

def preprocess(examples):
    """Process images: resize to 224x224, normalize for ViT."""
    images = [img.convert("RGB") for img in examples["image"]]
    inputs = processor(images=images, return_tensors="pt")
    inputs["labels"] = examples["label"]
    return inputs

# Apply preprocessing
print("Preprocessing images...")
train_ds.set_transform(preprocess)
eval_ds.set_transform(preprocess)


# ── Cell 4: Load Pre-trained ViT + New Classification Head ──────────────────

print(f"Loading base model: {BASE_MODEL}")

model = ViTForImageClassification.from_pretrained(
    BASE_MODEL,
    num_labels=2,
    id2label=ID2LABEL,
    label2id=LABEL2ID,
    ignore_mismatched_sizes=True,  # needed since we're changing the head
)

# Freeze early ViT layers (encoder layers 0-7), fine-tune layers 8-11 + head
for name, param in model.named_parameters():
    if "classifier" in name:
        # Always train the classification head
        param.requires_grad = True
    elif "layernorm" in name or "layer.8" in name or "layer.9" in name or "layer.10" in name or "layer.11" in name:
        # Fine-tune last 4 encoder layers + layer norms
        param.requires_grad = True
    else:
        # Freeze everything else
        param.requires_grad = False

trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
total = sum(p.numel() for p in model.parameters())
print(f"Trainable parameters: {trainable:,} / {total:,} ({100*trainable/total:.1f}%)")


# ── Cell 5: Training ────────────────────────────────────────────────────────

accuracy_metric = evaluate.load("accuracy")
f1_metric = evaluate.load("f1")

def compute_metrics(eval_pred):
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=-1)
    acc = accuracy_metric.compute(predictions=predictions, references=labels)
    f1 = f1_metric.compute(predictions=predictions, references=labels, average="binary")
    return {**acc, **f1}


training_args = TrainingArguments(
    output_dir="./vit-real-vs-fake",
    num_train_epochs=NUM_EPOCHS,
    per_device_train_batch_size=BATCH_SIZE,
    per_device_eval_batch_size=BATCH_SIZE,
    learning_rate=LEARNING_RATE,
    lr_scheduler_type="cosine",
    warmup_ratio=0.1,
    weight_decay=0.01,
    evaluation_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
    metric_for_best_model="accuracy",
    logging_steps=50,
    fp16=True,  # mixed precision for faster training on T4
    dataloader_num_workers=2,
    push_to_hub=True,
    hub_model_id=HUB_MODEL_ID,
    hub_token=HF_TOKEN,
    report_to="none",
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_ds,
    eval_dataset=eval_ds,
    compute_metrics=compute_metrics,
)

print("Starting training...")
trainer.train()


# ── Cell 6: Evaluate & Push to Hub ──────────────────────────────────────────

print("\n Final evaluation:")
results = trainer.evaluate()
for key, value in results.items():
    print(f"  {key}: {value:.4f}" if isinstance(value, float) else f"  {key}: {value}")

# Push the best model + processor to HuggingFace Hub
print("\nPushing model to HuggingFace Hub...")
trainer.push_to_hub(commit_message="Real vs Fake ViT classifier — trained on CIFAKE")
processor.push_to_hub(HUB_MODEL_ID, token=HF_TOKEN)

print(f"\n✅ Model published at: https://huggingface.co/{HUB_MODEL_ID}")
print("You can now use it via the Inference API!")


# ── Cell 7: Quick Test ──────────────────────────────────────────────────────

from transformers import pipeline

pipe = pipeline("image-classification", model=f"./vit-real-vs-fake")

# Test with a sample from eval set
test_image = eval_ds[0]["image"] if hasattr(eval_ds[0], "image") else None
if test_image:
    result = pipe(test_image)
    print(f"\nTest prediction: {result}")
else:
    print("\nModel ready! Test it on HuggingFace or via your Express server.")
