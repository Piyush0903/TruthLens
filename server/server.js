require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

/*
========================================
UPLOAD FOLDER
========================================
*/

const uploadDir = "uploads";

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

/*
========================================
MULTER STORAGE
========================================
*/

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

/*
========================================
FILE VALIDATION
========================================
*/

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;

  const extName = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );

  const mimeType = allowedTypes.test(file.mimetype);

  if (extName && mimeType) {
    cb(null, true);
  } else {
    cb(new Error("Only PNG and JPG files are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

/*
========================================
FILE CLEANUP HELPER
========================================
*/

function deleteFile(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) console.error("Failed to delete uploaded file:", err.message);
      else console.log("Cleaned up:", filePath);
    });
  }
}

/*
========================================
AI DETECTION — HuggingFace Inference API
Model: umm-maybe/AI-image-detector
✓ Confirmed hosted Inference API support (100+ active Spaces use it)
Labels: "artificial" (AI-generated) | "human" (real)
Returns: { status: "REAL" | "AI-GENERATED", confidence: 0-100 }
========================================
*/

async function detectWithHuggingFace(filePath, mimeType) {
  const HF_TOKEN = process.env.HF_TOKEN;

  // Guard: token must exist and look like a real HF token (starts with hf_ and is long enough)
  if (!HF_TOKEN || !HF_TOKEN.startsWith("hf_") || HF_TOKEN.length < 20) {
    throw new Error(
      "HuggingFace API token not configured. Add your token to server/.env as HF_TOKEN.",
    );
  }

  const imageBuffer = fs.readFileSync(filePath);

  const HF_URL =
    "https://api-inference.huggingface.co/models/umm-maybe/AI-image-detector";

  // First attempt — may return 503 if model is cold-starting
  let response = await fetch(HF_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      "Content-Type": mimeType,
    },
    body: imageBuffer,
  });

  // 503 = model warming up — retry with wait_for_model
  if (response.status === 503) {
    console.log("Model warming up, retrying with wait_for_model=true...");
    response = await fetch(`${HF_URL}?wait_for_model=true`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        "Content-Type": mimeType,
      },
      body: imageBuffer,
    });
  }

  if (!response.ok) {
    const errText = await response.text();
    const clean = errText.replace(/<[^>]+>/g, "").trim().slice(0, 300);
    throw new Error(`HuggingFace API error ${response.status}: ${clean}`);
  }

  const data = await response.json();
  console.log("Model output:", JSON.stringify(data));

  // Response: [{ label: "artificial", score: 0.85 }, { label: "human", score: 0.15 }]
  const artificialEntry = data.find((d) => d.label === "artificial");
  const humanEntry = data.find((d) => d.label === "human");

  const artificialScore = artificialEntry ? artificialEntry.score : 0;
  const humanScore = humanEntry ? humanEntry.score : 0;

  const isAI = artificialScore > humanScore;
  const status = isAI ? "AI-GENERATED" : "REAL";
  const confidence = Math.round((isAI ? artificialScore : humanScore) * 100);

  return { status, confidence };
}

/*
========================================
API ROUTE
========================================
*/

app.post("/api/detect", upload.single("image"), async (req, res) => {
  const filePath = req.file ? req.file.path : null;

  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const result = await detectWithHuggingFace(filePath);

    res.json(result);
  } catch (error) {
    console.error("Detection error:", error.message);
    res.status(500).json({ message: error.message });
  } finally {
    // Always clean up uploaded file regardless of success or failure
    deleteFile(filePath);
  }
});

/*
========================================
ERROR HANDLER
========================================
*/

app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message });
});

/*
========================================
START SERVER
========================================
*/

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(
    `HuggingFace token: ${process.env.HF_TOKEN ? "✓ configured" : "✗ MISSING — set HF_TOKEN in .env"}`,
  );
});
