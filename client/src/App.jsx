import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { ArrowRight, Menu, X } from 'lucide-react';
import "./App.css";

const BG_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_155101_f2540600-6fe9-433e-8e48-b3f4b72f0727.mp4";

const NAV_ITEMS = ['Detector', 'How it works', 'Insights', 'History'];

function HamburgerButton({ open, onClick }) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden relative w-9 h-9 flex items-center justify-center rounded-full transition-all duration-300 z-50"
      style={{ backgroundColor: open ? '#1a1a1a' : 'transparent' }}
      aria-label="Toggle menu"
    >
      <span
        className="absolute transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{ opacity: open ? 0 : 1, transform: open ? 'rotate(-90deg) scale(0.5)' : 'rotate(0deg) scale(1)' }}
      >
        <Menu size={20} color="white" strokeWidth={1.5} />
      </span>
      <span
        className="absolute transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{ opacity: open ? 1 : 0, transform: open ? 'rotate(0deg) scale(1)' : 'rotate(90deg) scale(0.5)' }}
      >
        <X size={20} color="white" strokeWidth={1.5} />
      </span>
    </button>
  );
}

function MobileMenu({ open, onClose }) {
  return (
    <>
      <div
        className="fixed inset-0 z-30 lg:hidden transition-all duration-500"
        style={{
          backdropFilter: open ? 'blur(12px)' : 'blur(0px)',
          backgroundColor: open ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0)',
          pointerEvents: open ? 'auto' : 'none',
        }}
        onClick={onClose}
      />

      <div
        className="fixed top-0 left-0 right-0 z-40 lg:hidden overflow-hidden"
        style={{
          maxHeight: open ? '420px' : '0px',
          transition: 'max-height 0.5s cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        <div
          className="pt-20 pb-6 px-5"
          style={{ backgroundColor: 'rgba(8,8,8,0.97)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item, i) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={onClose}
                className="text-white/70 hover:text-white text-base py-3 px-3 rounded-xl hover:bg-white/5 transition-all duration-200 flex items-center justify-between group"
                style={{
                  fontFamily: 'Inter, sans-serif',
                  transitionDelay: open ? `${i * 50 + 80}ms` : '0ms',
                  opacity: open ? 1 : 0,
                  transform: open ? 'translateY(0)' : 'translateY(-8px)',
                  transition: `opacity 0.4s cubic-bezier(0.23,1,0.32,1) ${i * 50 + 80}ms, transform 0.4s cubic-bezier(0.23,1,0.32,1) ${i * 50 + 80}ms, color 0.2s, background 0.2s`,
                }}
              >
                {item}
                <ArrowRight size={14} className="opacity-0 group-hover:opacity-40 -translate-x-1 group-hover:translate-x-0 transition-all duration-200" />
              </a>
            ))}
          </div>

          <div
            className="mt-5 pt-5"
            style={{
              borderTop: '1px solid rgba(255,255,255,0.07)',
              transitionDelay: open ? '360ms' : '0ms',
              opacity: open ? 1 : 0,
              transform: open ? 'translateY(0)' : 'translateY(-8px)',
              transition: `opacity 0.4s cubic-bezier(0.23,1,0.32,1) 360ms, transform 0.4s cubic-bezier(0.23,1,0.32,1) 360ms`,
            }}
          >
            <button
              onClick={() => { onClose(); document.getElementById('detector')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="w-full py-3 rounded-full text-black text-sm font-medium transition-all duration-300 hover:opacity-80"
              style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#ffffff' }}
            >
              Start Scanning
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <nav className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 lg:px-10 lg:py-6">
        <span className="text-white text-xl font-semibold tracking-tight" style={{ fontFamily: 'Inter, sans-serif' }}>
          TruthLens
        </span>
        <div className="hidden lg:flex items-center gap-1 rounded-full px-2 py-1.5" style={{ backgroundColor: 'rgba(12, 12, 12, 0.4)', backdropFilter: 'blur(10px)' }}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-white/80 hover:text-white text-sm px-4 py-1.5 rounded-full hover:bg-white/10 transition-all duration-200"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {item}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <HamburgerButton open={open} onClick={() => setOpen((v) => !v)} />
          <button
            onClick={() => document.getElementById('detector')?.scrollIntoView({ behavior: 'smooth' })}
            className="hidden lg:flex items-center gap-2 text-sm font-medium px-5 py-2 rounded-full text-black transition-all duration-300 hover:opacity-80 group shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.3)]"
            style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#ffffff' }}
          >
            Start Scanning
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>
        </div>
      </nav>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [scanHistory, setScanHistory] = useState([]);

  /* ── Dynamic stats derived from scan history ── */
  const stats = useMemo(() => {
    if (scanHistory.length === 0) return null;
    const realCount = scanHistory.filter((s) => s.status === "REAL").length;
    const aiCount = scanHistory.length - realCount;
    const avgConf = Math.round(
      scanHistory.reduce((sum, s) => sum + s.confidence, 0) /
        scanHistory.length,
    );
    return {
      total: scanHistory.length,
      realPercent: Math.round((realCount / scanHistory.length) * 100),
      aiPercent: Math.round((aiCount / scanHistory.length) * 100),
      avgConf,
    };
  }, [scanHistory]);

  /* ── File selection / drag-drop ── */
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
    handleFileChange(e.dataTransfer.files[0]);
  };

  /* ── Scan ── */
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
        { headers: { "Content-Type": "multipart/form-data" } },
      );

      const scanEntry = {
        id: Date.now(),
        filename: selectedFile.name,
        preview,
        status: response.data.status,
        confidence: response.data.confidence,
        timestamp: new Date(),
      };

      setResult(response.data);
      setScanHistory((prev) => [scanEntry, ...prev].slice(0, 10));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Backend server not running.");
    } finally {
      setLoading(false);
    }
  };

  const fmt = (date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="relative w-full min-h-screen bg-black" style={{ fontFamily: 'Inter, sans-serif' }}>
      
      {/* ── HERO SECTION ── */}
      <div className="relative w-full h-screen overflow-hidden">
        <video
          className="absolute inset-0 z-0 w-full h-full object-cover opacity-80"
          src={BG_VIDEO}
          autoPlay
          loop
          muted
          playsInline
        />

        {/* Gradient overlay to blend with the black background below */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-black/40 to-black"></div>

        <Navbar />

        <div className="relative z-20 flex flex-col items-center text-center h-full justify-center px-5 sm:px-8 -mt-16">
          <h1
            className="text-white font-normal leading-[1.12] tracking-tight max-w-4xl"
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(2rem, 6vw, 4.5rem)',
            }}
          >
            Where authenticity finds its proof
            <br className="hidden sm:block" />
            {' '}and reality reclaims its narrative
          </h1>

          <p
            className="mt-6 text-white/70 text-sm md:text-base leading-relaxed max-w-sm sm:max-w-md md:max-w-lg"
            style={{ fontFamily: "'Courier New', Courier, monospace", letterSpacing: '0.01em' }}
          >
            a seamless bridge - where raw pixels
            <br className="hidden sm:block" />
            {' '}and machine clarity converge as one
          </p>

          <button
            onClick={() => document.getElementById('detector')?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-8 md:mt-10 flex items-center gap-2.5 px-6 py-3 rounded-full text-black text-sm font-medium transition-all duration-300 hover:opacity-80 group shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]"
            style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#ffffff' }}
          >
            Watch it unfold
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-200" />
          </button>
        </div>
      </div>

      {/* ── DETECTOR SECTION ── */}
      <div id="detector" className="relative z-20 bg-black text-white px-6 py-20 min-h-screen">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight bg-gradient-to-r from-gray-100 to-gray-500 bg-clip-text text-transparent">
              AI Image Detection Engine
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Upload an image to our advanced machine learning pipeline. 
              Determine with pinpoint accuracy whether the content is authentic or synthesized.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* LEFT — Upload */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-md transition-all duration-300 hover:border-white/20">
              <h2 className="text-2xl font-semibold tracking-tight mb-4 text-white/90">Upload Source File</h2>
              <p className="text-white/50 mb-6 leading-relaxed text-sm">
                Supported formats: PNG and JPG. Maximum upload size: 5 MB.
              </p>

              {/* Drop zone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="border-2 border-dashed border-white/20 rounded-3xl p-10 text-center hover:border-white/40 transition-all duration-300 bg-black/50 cursor-pointer group"
                onClick={() => document.getElementById("fileUpload").click()}
              >
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg"
                  id="fileUpload"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files[0])}
                />
                <div className="flex flex-col items-center pointer-events-none">
                  <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300 opacity-80">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-white/70">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                  </div>
                  <p className="text-xl font-medium mb-2 text-white/80">
                    Drag &amp; Drop Image
                  </p>
                  <p className="text-white/40 text-sm">or click to browse local files</p>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mt-6 bg-red-950/40 border border-red-500/50 text-red-200 px-4 py-4 rounded-2xl text-sm">
                  {error}
                </div>
              )}

              {/* Preview */}
              {preview && (
                <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-white/90">Source Preview</h3>
                    <span className="bg-white/10 text-white/80 px-3 py-1 rounded-full text-xs font-medium border border-white/5">
                      Ready for Scan
                    </span>
                  </div>
                  <div className="relative group overflow-hidden rounded-3xl border border-white/10">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full max-h-[420px] object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              )}

              {/* Scan button */}
              {selectedFile && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleScan(); }}
                  disabled={loading}
                  className="w-full mt-8 flex items-center justify-center gap-2 bg-white text-black hover:bg-gray-200 transition-all duration-300 py-4 rounded-2xl text-base font-semibold shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                      Analyzing Architecture...
                    </>
                  ) : (
                    <>
                      Execute Verification
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-200" />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* RIGHT — Info + Stats */}
            <div className="space-y-8">
              
              {/* RESULT SECTION - Appears at top of right column when ready */}
              {result && (
                <div className="bg-[#0a0a0a] border border-white/20 rounded-3xl p-8 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-right-8 duration-700 relative overflow-hidden">
                  
                  {/* Subtle glow effect based on result */}
                  <div className={`absolute -top-20 -right-20 w-40 h-40 blur-3xl opacity-20 rounded-full ${result.status === "REAL" ? "bg-emerald-500" : "bg-rose-500"}`}></div>

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 relative z-10">
                    <div>
                      <h2 className="text-2xl font-bold mb-1">Analysis Complete</h2>
                      <p className="text-white/50 text-sm font-mono">ID: {Date.now().toString(16).toUpperCase()}</p>
                    </div>
                    <span
                      className={`px-5 py-2.5 rounded-full text-sm font-bold tracking-widest uppercase flex items-center gap-2 ${
                        result.status === "REAL"
                          ? "bg-emerald-950/50 text-emerald-400 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                          : "bg-rose-950/50 text-rose-400 border border-rose-500/30 shadow-[0_0_20px_rgba(244,63,94,0.2)]"
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${result.status === "REAL" ? "bg-emerald-400" : "bg-rose-400"} animate-pulse`}></span>
                      {result.status}
                    </span>
                  </div>

                  {/* Confidence bar */}
                  <div className="mb-6 relative z-10">
                    <div className="flex justify-between mb-3 text-sm">
                      <span className="text-white/70 font-medium">Certainty Index</span>
                      <span className="font-mono font-bold text-white">
                        {result.confidence}%
                      </span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
                      <div
                        className={`h-full transition-all duration-1000 ease-out ${
                          result.status === "REAL"
                            ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                            : "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]"
                        }`}
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* How it works */}
              <div id="how-it-works" className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
                <h2 className="text-xl font-semibold tracking-tight mb-5 text-white/90">Platform Infrastructure</h2>
                <div className="space-y-5 text-white/50 leading-relaxed text-sm font-light">
                  <p>
                    Our core engine utilizes a deep neural network trained to detect microscopic inconsistencies inherent in AI-synthesized imagery—focusing on artifacts created by GANs and diffusion models.
                  </p>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-white/80 font-medium mb-3 text-xs uppercase tracking-wider">Detection Pipeline</p>
                    <ul className="space-y-3 font-mono text-xs">
                      <li className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-[10px]">01</span>
                        <span>Multi-layer Texture Analysis</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-[10px]">02</span>
                        <span>Geometric Facial Symmetry Verification</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-[10px]">03</span>
                        <span>Generative Noise Pattern Recognition</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Session Stats */}
              <div id="insights" className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
                <h2 className="text-xl font-semibold tracking-tight mb-6 text-white/90">Session Analytics</h2>

                {stats ? (
                  <>
                    <div className="grid grid-cols-3 gap-4 mb-8">
                      <div className="bg-black rounded-2xl p-4 border border-white/5 text-center transition-all hover:border-white/20">
                        <h3 className="text-2xl font-medium text-white/90 font-mono">
                          {stats.total}
                        </h3>
                        <p className="text-white/40 mt-1 text-xs uppercase tracking-widest">Scans</p>
                      </div>
                      <div className="bg-black rounded-2xl p-4 border border-white/5 text-center transition-all hover:border-white/20">
                        <h3 className="text-2xl font-medium text-white/90 font-mono">
                          {stats.avgConf}<span className="text-sm">%</span>
                        </h3>
                        <p className="text-white/40 mt-1 text-xs uppercase tracking-widest">Avg Conf</p>
                      </div>
                      <div className="bg-black rounded-2xl p-4 border border-white/5 text-center transition-all hover:border-white/20">
                        <h3 className="text-2xl font-medium text-white/90 font-mono">
                          {stats.realPercent}<span className="text-sm">%</span>
                        </h3>
                        <p className="text-white/40 mt-1 text-xs uppercase tracking-widest">Authentic</p>
                      </div>
                    </div>

                    {/* Progress bars */}
                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between text-xs text-white/50 mb-2 font-mono uppercase">
                          <span>Authentic Baseline</span>
                          <span>{stats.realPercent}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                          <div
                            className="bg-white/80 h-full rounded-full transition-all duration-700"
                            style={{ width: `${stats.realPercent}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs text-white/50 mb-2 font-mono uppercase">
                          <span>Synthetic Baseline</span>
                          <span>{stats.aiPercent}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                          <div
                            className="bg-white/30 h-full rounded-full transition-all duration-700"
                            style={{ width: `${stats.aiPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10 text-white/30 border border-dashed border-white/10 rounded-2xl">
                    <p className="text-sm font-medium">Awaiting dataset telemetry...</p>
                    <p className="text-xs mt-2 opacity-60">Initialize a scan to begin recording metrics.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── SCAN HISTORY ── */}
          {scanHistory.length > 0 && (
            <div id="history" className="mt-8 bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                <h2 className="text-xl font-semibold tracking-tight text-white/90">Verification Ledger</h2>
                <span className="text-white/40 text-xs font-mono bg-white/5 px-3 py-1 rounded-full">
                  {scanHistory.length} entry{scanHistory.length > 1 ? "s" : ""}
                </span>
              </div>

              <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                {scanHistory.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex-shrink-0 w-52 bg-black border border-white/5 rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-300 group"
                  >
                    <div className="relative h-32 overflow-hidden">
                      <img
                        src={scan.preview}
                        alt={scan.filename}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                      <div className="absolute bottom-2 left-2 flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${scan.status === "REAL" ? "bg-emerald-500 shadow-[0_0_5px_#10b981]" : "bg-rose-500 shadow-[0_0_5px_#f43f5e]"}`}></span>
                        <span className="text-[10px] font-bold tracking-widest text-white/90 font-mono">
                          {scan.status}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p
                        className="text-xs text-white/40 truncate mb-4 font-mono"
                        title={scan.filename}
                      >
                        {scan.filename}
                      </p>
                      
                      <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden mb-2">
                        <div
                          className={`h-full rounded-full ${
                            scan.status === "REAL"
                              ? "bg-emerald-500"
                              : "bg-rose-500"
                          }`}
                          style={{ width: `${scan.confidence}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-white/50 font-mono">
                        <span>CONF: {scan.confidence}%</span>
                        <span>{fmt(scan.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
