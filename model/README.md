# Model Training

This directory contains the Kaggle training notebook for fine-tuning a custom
Vision Transformer (ViT) to classify real vs. AI-generated images.

## Files

| File | Description |
|------|-------------|
| `train_model.py` | Complete training script — copy cells into a Kaggle notebook |

## How to train your own model

### 1. Create a Kaggle account & notebook

Go to [kaggle.com](https://kaggle.com) → **Create → New Notebook**

Enable: **Settings → Accelerator → GPU T4 x2**

### 2. Add the dataset

In the notebook sidebar: **Add Data** → search for:
```
cifake-real-and-ai-generated-synthetic-images
```
by `birdy654`

### 3. Add your HuggingFace token as a Kaggle Secret

**Add-ons → Secrets → Add New Secret**

| Name | Value |
|------|-------|
| `HF_TOKEN` | Your HuggingFace token (`hf_...`) |

### 4. Run the notebook

Copy the contents of `train_model.py` into notebook cells and run them in order.

Training takes approximately **15–20 minutes** on a T4 GPU.

### 5. Update the server

After training completes, `trainer.push_to_hub()` will publish the model to:
```
https://huggingface.co/YOUR_USERNAME/real-vs-fake-vit-classifier
```

Then update `server/server.js`:
```js
const HF_URL =
  "https://api-inference.huggingface.co/models/YOUR_USERNAME/real-vs-fake-vit-classifier";
```

## Architecture

- **Base**: `google/vit-base-patch16-224` (ImageNet-21k pretrained)
- **Freeze**: Encoder layers 0–7 (feature extraction stays frozen)
- **Fine-tune**: Layers 8–11 + new binary classification head
- **Labels**: `REAL` (0), `FAKE` (1)
- **Expected accuracy**: ~98% on CIFAKE test set
