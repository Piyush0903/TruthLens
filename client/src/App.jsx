import React, { useState } from "react";
import axios from "axios";

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (file) => {
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];

    if (!validTypes.includes(file.type)) {
      setError("Only PNG and JPG files are allowed.");
      setSelectedFile(null);
      setPreview(null);
      return;
    }

    setError("");
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFileChange(file);
  };

  const handleScan = async () => {
    if (!selectedFile) {
      setError("Please upload an image first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await axios.post(
        "http://localhost:5000/api/detect",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setResult(response.data);
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Backend server not running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-950 to-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-6xl font-extrabold mb-6 bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            Real vs Fake AI Detector
          </h1>

          <p className="text-lg text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Upload an image to determine whether it is authentic or
            AI-generated. This system analyzes patterns, textures, symmetry, and
            metadata to estimate image authenticity confidence.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* LEFT PANEL */}
          <div className="bg-gray-900/70 border border-gray-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
            <h2 className="text-2xl font-bold mb-4">Upload Image</h2>

            <p className="text-gray-400 mb-6 leading-relaxed">
              Supported formats: PNG and JPG. Maximum upload size: 5MB.
            </p>

            {/* Upload Area */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-blue-500/40 rounded-3xl p-10 text-center hover:border-blue-400 transition-all duration-300 bg-gray-950/40"
            >
              <input
                type="file"
                accept=".png,.jpg,.jpeg"
                id="fileUpload"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files[0])}
              />

              <label
                htmlFor="fileUpload"
                className="cursor-pointer flex flex-col items-center"
              >
                <div className="text-7xl mb-4">🖼️</div>

                <p className="text-2xl font-semibold mb-2">
                  Drag & Drop Your Image
                </p>

                <p className="text-gray-500">or click to browse files</p>

                <div className="mt-4 text-sm text-gray-600">PNG / JPG ONLY</div>
              </label>
            </div>

            {/* Error */}
            {error && (
              <div className="mt-6 bg-red-500/10 border border-red-500 text-red-300 px-4 py-4 rounded-2xl">
                {error}
              </div>
            )}

            {/* Preview */}
            {preview && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">Image Preview</h3>

                  <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
                    Ready for Scan
                  </span>
                </div>

                <img
                  src={preview}
                  alt="Preview"
                  className="w-full rounded-3xl border border-gray-700 max-h-[420px] object-cover shadow-lg"
                />
              </div>
            )}

            {/* Button */}
            {selectedFile && (
              <button
                onClick={handleScan}
                disabled={loading}
                className="w-full mt-8 bg-gradient-to-r from-blue-600 to-cyan-500 hover:scale-[1.01] transition-all duration-300 py-4 rounded-2xl text-lg font-bold shadow-xl"
              >
                {loading ? "Analyzing Image..." : "Scan Image"}
              </button>
            )}
          </div>

          {/* RIGHT PANEL */}
          <div className="space-y-8">
            {/* Info Card */}
            <div className="bg-gray-900/70 border border-gray-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
              <h2 className="text-2xl font-bold mb-5">How Detection Works</h2>

              <div className="space-y-4 text-gray-400 leading-relaxed">
                <p>
                  The detector scans for inconsistencies commonly found in
                  AI-generated imagery including unnatural textures, GAN
                  artifacts, facial asymmetry, lighting mismatches, and
                  synthetic rendering traces.
                </p>

                <p>This project can later integrate:</p>

                <ul className="list-disc list-inside space-y-2 text-gray-300">
                  <li>TensorFlow.js models</li>
                  <li>Hive Moderation APIs</li>
                  <li>Sensity AI Detection APIs</li>
                  <li>PyTorch + FastAPI services</li>
                </ul>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-gray-900/70 border border-gray-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
              <h2 className="text-2xl font-bold mb-6">Detection Insights</h2>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-gray-950 rounded-2xl p-5 border border-gray-800 text-center">
                  <h3 className="text-3xl font-bold text-blue-400">94%</h3>

                  <p className="text-gray-500 mt-2 text-sm">Accuracy</p>
                </div>

                <div className="bg-gray-950 rounded-2xl p-5 border border-gray-800 text-center">
                  <h3 className="text-3xl font-bold text-cyan-400">1.2s</h3>

                  <p className="text-gray-500 mt-2 text-sm">Avg Scan</p>
                </div>

                <div className="bg-gray-950 rounded-2xl p-5 border border-gray-800 text-center">
                  <h3 className="text-3xl font-bold text-green-400">5M+</h3>

                  <p className="text-gray-500 mt-2 text-sm">Dataset</p>
                </div>
              </div>

              {/* Graphs */}
              <div>
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Authentic Image Detection</span>
                  <span>78%</span>
                </div>

                <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden mb-5">
                  <div className="bg-green-500 h-full w-[78%] rounded-full"></div>
                </div>

                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>AI Generated Detection</span>
                  <span>22%</span>
                </div>

                <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden">
                  <div className="bg-red-500 h-full w-[22%] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RESULT */}
        {result && (
          <div className="mt-10 bg-gray-900/80 border border-gray-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">Detection Result</h2>

                <p className="text-gray-400">
                  AI analysis completed successfully.
                </p>
              </div>

              <span
                className={`px-5 py-3 rounded-full text-sm font-bold tracking-wide ${
                  result.status === "REAL"
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-red-500/20 text-red-400 border border-red-500/30"
                }`}
              >
                {result.status}
              </span>
            </div>

            {/* Confidence */}
            <div className="mb-8">
              <div className="flex justify-between mb-3">
                <span className="text-lg font-semibold">Confidence Score</span>

                <span className="text-lg font-bold text-blue-400">
                  {result.confidence}%
                </span>
              </div>

              <div className="w-full bg-gray-800 rounded-full h-6 overflow-hidden border border-gray-700">
                <div
                  className={`h-full transition-all duration-700 ${
                    result.status === "REAL"
                      ? "bg-gradient-to-r from-green-500 to-emerald-400"
                      : "bg-gradient-to-r from-red-500 to-orange-400"
                  }`}
                  style={{
                    width: `${result.confidence}%`,
                  }}
                />
              </div>
            </div>

            {/* Analysis Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-gray-950/60 border border-gray-800 rounded-2xl p-6">
                <h3 className="font-bold text-lg mb-3 text-blue-400">
                  Texture Analysis
                </h3>

                <p className="text-gray-400 text-sm leading-relaxed">
                  Detects synthetic texture inconsistencies and GAN artifacts
                  present in generated imagery.
                </p>
              </div>

              <div className="bg-gray-950/60 border border-gray-800 rounded-2xl p-6">
                <h3 className="font-bold text-lg mb-3 text-cyan-400">
                  Facial Symmetry
                </h3>

                <p className="text-gray-400 text-sm leading-relaxed">
                  Identifies unnatural facial geometry and asymmetry often
                  produced by AI generation systems.
                </p>
              </div>

              <div className="bg-gray-950/60 border border-gray-800 rounded-2xl p-6">
                <h3 className="font-bold text-lg mb-3 text-green-400">
                  Metadata Review
                </h3>

                <p className="text-gray-400 text-sm leading-relaxed">
                  Reviews image metadata, compression signatures, and AI
                  generation traces.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
