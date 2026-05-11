# TruthLens — Real vs Fake AI Image Detector

> An end-to-end web application that detects whether an image is **authentic** or **AI-generated**, powered by a Vision Transformer (ViT) model served via the HuggingFace Inference API.

![Hero](https://img.shields.io/badge/stack-React%20%7C%20Express%20%7C%20HuggingFace-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen?style=flat-square)
![Python](https://img.shields.io/badge/python-3.10%2B-yellow?style=flat-square)

---

## ✨ Features

- 🖼️ **Drag & drop** image upload with live preview
- 🤖 **Real-time AI classification** via HuggingFace Inference API
- 📊 **Confidence score** with animated progress bar
- 🕒 **Session history** — last 10 scans with thumbnails
- 📈 **Live session analytics** — authentic vs synthetic breakdown
- 🔒 **Automatic file cleanup** — uploaded images deleted after processing
- 📱 **Fully responsive** — optimised for mobile and desktop

---

## 🏗️ Architecture

```
my-react-app/
├── client/                 # React 19 + Vite + TailwindCSS frontend
│   └── src/
│       ├── App.jsx         # Main UI (hero, detector, history, analytics)
│       └── main.jsx        # React entry point
├── server/                 # Node.js + Express backend
│   ├── server.js           # REST API, Multer upload, HuggingFace call
│   ├── .env.example        # Environment variable template
│   └── uploads/            # Temp upload dir (auto-cleaned after each scan)
└── model/
    └── train_model.py      # Kaggle training script (ViT transfer learning)
```

### Detection Pipeline

```
User uploads image
       ↓
Express server (port 5000)
       ↓  Multer — validates & stores temporarily
HuggingFace Inference API
       ↓  umm-maybe/AI-image-detector (ViT binary classifier)
Result { status, confidence }
       ↓
React UI — result card + confidence bar + history entry
       ↓
Temp file deleted from server
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- A free **HuggingFace account** with an access token → [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/truthlens.git
cd truthlens
```

### 2. Set up the server

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Edit `server/.env` and add your HuggingFace token:

```env
HF_TOKEN=hf_your_token_here
PORT=5000
```

Start the server:

```bash
npm run dev      # development (nodemon auto-reload)
# or
npm start        # production
```

Server runs on **http://localhost:5000**

### 3. Set up the client

```bash
cd client
npm install
npm run dev
```

Client runs on **http://localhost:5173**

---

## 🧠 Model — Transfer Learning (Custom Training)

The `model/` directory contains a complete Kaggle training script to fine-tune your own classifier.

### Base model
`google/vit-base-patch16-224` — Vision Transformer pretrained on ImageNet-21k

### Dataset
**CIFAKE** — 100,000 real + AI-generated images  
Kaggle: `birdy654/cifake-real-and-ai-generated-synthetic-images`

### Training approach
- Freeze ViT encoder layers 0–7 (transfer learning)
- Fine-tune layers 8–11 + new binary classification head
- ~30% of parameters are trainable
- Trains in ~15–20 min on Kaggle free T4 GPU

### Run on Kaggle

1. Create a new Kaggle Notebook with **GPU T4 x2** accelerator
2. Add the CIFAKE dataset to the notebook
3. Go to **Add-ons → Secrets** and add `HF_TOKEN`
4. Copy the contents of `model/train_model.py` into notebook cells
5. Run all cells — the trained model will be pushed to your HuggingFace account
6. Update `HF_URL` in `server/server.js` to point to your model

---

## 🔌 API Reference

### `POST /api/detect`

Accepts a multipart form upload and returns a classification result.

**Request**

| Field | Type | Description |
|-------|------|-------------|
| `image` | `File` | PNG or JPG, max 5 MB |

**Response**

```json
{
  "status": "REAL",
  "confidence": 87
}
```

| Field | Type | Values |
|-------|------|--------|
| `status` | `string` | `"REAL"` or `"AI-GENERATED"` |
| `confidence` | `number` | `0–100` (percentage) |

**Error response**

```json
{
  "message": "Only PNG and JPG files are allowed"
}
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, TailwindCSS, Lucide Icons, Axios |
| Backend | Node.js, Express 5, Multer, dotenv |
| AI/ML | HuggingFace Inference API, `umm-maybe/AI-image-detector` |
| Training | Python, HuggingFace Transformers, CIFAKE dataset, Kaggle |

---

## ⚙️ Environment Variables

Create `server/.env` from `server/.env.example`:

| Variable | Required | Description |
|----------|----------|-------------|
| `HF_TOKEN` | ✅ Yes | HuggingFace access token (starts with `hf_`) |
| `PORT` | ❌ No | Server port (default: `5000`) |

> ⚠️ **Never commit your `.env` file.** It is listed in `.gitignore`.

---

## 📁 Scripts

### Server (`/server`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm start` | Start in production mode |

### Client (`/client`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [umm-maybe/AI-image-detector](https://huggingface.co/umm-maybe/AI-image-detector) — ViT binary classifier for AI image detection
- [CIFAKE dataset](https://www.kaggle.com/datasets/birdy654/cifake-real-and-ai-generated-synthetic-images) — Jordan J. Bird & Ahmad Lotfi, 2023
- [google/vit-base-patch16-224](https://huggingface.co/google/vit-base-patch16-224) — Vision Transformer base model
- [HuggingFace](https://huggingface.co) — Inference API infrastructure
