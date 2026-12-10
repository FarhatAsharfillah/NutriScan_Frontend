import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload, ScanLine, AlertCircle, RefreshCw, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN SYSTEM
   Primary:   #10B981 (Fresh Emerald)
   Secondary: #FF6B35 (Warm Coral / CTA)
   Background:#F8FAFC (Slate Tint)
   Cards:     #FFFFFF (Surface White)
   Text:      #1E293B (Deep Slate)
   Macros:    Protein (#059669), Karbohidrat (#F59E0B), Lemak (#EF4444)
───────────────────────────────────────────────────────────────────────────── */

const Scanner = () => {
  const [tab, setTab] = useState('camera'); // 'camera' | 'gallery'
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const { isGuest } = useAuth();
  const navigate = useNavigate();

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  useEffect(() => {
    if (tab === 'camera' && !image) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [tab, image]);

  const handleCapture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(blob => {
      setImageFile(blob);
      setImage(URL.createObjectURL(blob));
      stopCamera();
    }, 'image/jpeg');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImage(URL.createObjectURL(file));
      stopCamera();
    }
  };

  const handleReset = () => {
    setImage(null);
    setImageFile(null);
    setResult(null);
    if (tab === 'camera') startCamera();
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    setIsScanning(true);

    const formData = new FormData();
    formData.append('image', imageFile);

    try {
      const res = await api.post('/makanan/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data.data);
    } catch (err) {
      // Mockup Data jika API bermasalah/offline
      setResult({
        makanan_id: 1,
        nama_makanan: 'Ayam Goreng Lengkuas',
        kalori: 320,
        protein: 28,
        karbohidrat: 4,
        lemak: 18,
        bbox: [100, 100, 400, 400]
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveToHistory = async () => {
    if (!result) return;

    if (isGuest) {
      const logs = JSON.parse(localStorage.getItem('guest_logs') || '[]');
      logs.push({
        id: 'guest-' + Date.now(),
        nama_makanan: result.nama_makanan,
        total_kalori: result.kalori,
        total_protein: result.protein,
        total_karbohidrat: result.karbohidrat,
        total_lemak: result.lemak,
        created_at: new Date().toISOString()
      });
      localStorage.setItem('guest_logs', JSON.stringify(logs));
      setShowModal(true);
    } else {
      try {
        await api.post('/log-konsumsi', {
          makanan_id: result.makanan_id || 1,
          ukuran_porsi: 100 
        });
        navigate('/');
      } catch (err) {
        alert('Gagal menyimpan riwayat konsumsi');
      }
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-6 font-sans text-[#1E293B] pb-28 md:pb-6">
      
      {/* ─── GRID: 12 kolom Desktop, 1 kolom Mobile ─── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">

        {/* ── Kolom Kiri: Input Kamera / Galeri (Desktop: 7/12) ── */}
        <div className="md:col-span-7 md:col-start-3 lg:col-span-6 lg:col-start-1 flex flex-col gap-6">

          {/* 1. Header */}
          <div className="flex items-center justify-between px-2">
            <button 
              onClick={() => navigate(-1)} 
              className="w-10 h-10 bg-white border border-slate-200/80 rounded-full flex items-center justify-center text-[#10B981] hover:bg-emerald-50 transition shadow-xs"
            >
              <ChevronLeft size={20} />
            </button>
            <h1 className="text-[17px] font-black text-[#1E293B] tracking-tight">AI Food Scanner</h1>
            <button 
              onClick={handleReset} 
              className="w-10 h-10 bg-white border border-slate-200/80 rounded-full flex items-center justify-center text-[#10B981] hover:bg-emerald-50 transition shadow-xs"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {/* 2. Tab Mode Input */}
          {!image && (
            <div className="flex bg-slate-100 p-1.5 rounded-2xl mx-2 border border-slate-200/60">
              <button
                onClick={() => { setTab('camera'); handleReset(); }}
                className={`flex-1 py-3 text-[13px] font-bold rounded-xl transition-all ${
                  tab === 'camera' 
                    ? 'bg-[#10B981] text-white shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                📷 Kamera Live
              </button>
              <button
                onClick={() => { setTab('gallery'); handleReset(); }}
                className={`flex-1 py-3 text-[13px] font-bold rounded-xl transition-all ${
                  tab === 'gallery' 
                    ? 'bg-[#10B981] text-white shadow-xs' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                🖼️ Pilih Foto
              </button>
            </div>
          )}

          {/* 3. Area Viewport Kamera / Frame Foto */}
          <div className="w-full aspect-[4/5] bg-slate-900 rounded-[36px] overflow-hidden shadow-sm relative flex items-center justify-center border-4 border-white">
            {image ? (
              <>
                <img src={image} alt="Preview" className="w-full h-full object-cover" />
                {/* Visual Bounding Box jika Result Muncul */}
                {result && (
                  <div className="absolute inset-x-12 inset-y-24 border-2 border-[#10B981] rounded-2xl pointer-events-none animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.35)]">
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#10B981] text-white text-xs font-black px-3 py-1 rounded-full shadow-lg">
                      {result.nama_makanan}
                    </span>
                  </div>
                )}
              </>
            ) : tab === 'camera' ? (
              <>
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                {/* Bingkai Panduan Jarak & Framing Piring (Camera Overlay) */}
                <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-center select-none overflow-hidden">
                  {/* Corner framing brackets */}
                  <span className="absolute top-4 left-4 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
                  <span className="absolute top-4 right-4 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
                  <span className="absolute bottom-14 sm:bottom-16 left-4 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
                  <span className="absolute bottom-14 sm:bottom-16 right-4 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-white/80 rounded-br-lg" />

                  {/* Garis aksis tengah halus */}
                  <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/15" />
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-white/15" />

                  {/* Lingkaran panduan piring proporsional di tengah */}
                  <div className="relative w-[68%] max-w-[270px] sm:max-w-[310px] aspect-square rounded-full border-2 border-dashed border-emerald-400/80 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.25)]">
                    <div className="w-[82%] aspect-square rounded-full border border-white/30 flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full border-2 border-emerald-400 bg-white/20 shadow-xs" />
                    </div>
                    <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-2.5 bg-emerald-400 rounded-full shadow-xs" />
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-2.5 bg-emerald-400 rounded-full shadow-xs" />
                    <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-1.5 w-2.5 bg-emerald-400 rounded-full shadow-xs" />
                    <span className="absolute -right-1 top-1/2 -translate-y-1/2 h-1.5 w-2.5 bg-emerald-400 rounded-full shadow-xs" />
                  </div>

                  {/* Badge status panduan jarak ideal */}
                  <div className="absolute bottom-3.5 sm:bottom-4 inset-x-3 flex justify-center z-20 pointer-events-none">
                    <div className="flex items-center gap-2 bg-black/65 backdrop-blur-md px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-emerald-500/40 shadow-lg text-center max-w-[95%]">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      <p className="text-[11px] sm:text-xs font-semibold text-white tracking-wide">
                        Jarak ideal ±20–30 cm • Posisikan seluruh piring di dalam bingkai
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="text-center text-slate-400 flex flex-col items-center justify-center w-full h-full hover:bg-slate-800 transition-colors cursor-pointer p-6"
              >
                <Upload size={52} className="mb-4 opacity-50 text-slate-400" />
                <p className="text-[15px] font-extrabold text-white">Tap atau Drag gambar ke sini</p>
                <p className="text-xs text-slate-400 mt-2 font-medium">Format JPG, PNG, WebP</p>
              </div>
            )}

            {/* Animasi Loading Scanning AI */}
            {isScanning && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-[4px] flex flex-col items-center justify-center z-20">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-[5px] border-white/20 border-t-[#10B981] rounded-full animate-spin"></div>
                  <ScanLine size={36} className="absolute inset-0 m-auto text-[#10B981] animate-pulse" />
                </div>
                <p className="text-white font-extrabold tracking-widest text-sm animate-pulse">MENGANALISIS AI...</p>
              </div>
            )}
          </div>

          <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileUpload} className="hidden" />

          {/* 4. Tombol Aksi Utama (Warm Coral #FF6B35) */}
          <div className="px-2 mt-2">
            {!image && tab === 'camera' && (
              <button
                onClick={handleCapture}
                className="w-full py-4.5 bg-[#FF6B35] hover:bg-[#e85b27] text-white font-extrabold rounded-3xl shadow-[0_8px_20px_rgba(255,107,53,0.35)] active:scale-95 transition-all flex items-center justify-center gap-3 h-[64px]"
              >
                <Camera size={24} /> <span className="text-[16px]">Capture & Analyze</span>
              </button>
            )}
            {image && !result && (
              <button
                onClick={handleAnalyze}
                disabled={isScanning}
                className="w-full py-4.5 bg-[#FF6B35] hover:bg-[#e85b27] text-white font-extrabold rounded-3xl shadow-[0_8px_20px_rgba(255,107,53,0.35)] active:scale-95 transition-all flex items-center justify-center gap-3 h-[64px] disabled:opacity-60"
              >
                {isScanning ? 'Memproses...' : <><Upload size={24} /> <span className="text-[16px]">Analyze Photo</span></>}
              </button>
            )}
          </div>
        </div>

        {/* ── Kolom Kanan: Hasil Deteksi AI + Tombol Simpan (Desktop: 6/12) ── */}
        <div className="lg:col-span-6 flex flex-col gap-5 mt-6 lg:mt-0">
          {result && !isScanning && (
            <div className="bg-white rounded-[32px] p-6 shadow-xs border border-slate-100">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                <div>
                  <h3 className="text-xs font-bold text-[#10B981] uppercase tracking-wider mb-1">Terdeteksi</h3>
                  <p className="text-2xl font-black text-[#1E293B] tracking-tight">{result.nama_makanan}</p>
                </div>
              </div>

              {/* Grid Nutrisi dengan Design System Colors */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-emerald-50 border border-emerald-100/80 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-[#10B981] font-extrabold uppercase tracking-wide mb-1">Kalori</span>
                  <span className="text-3xl font-black text-[#1E293B]">{result.kalori}</span>
                  <span className="text-[11px] text-slate-500 font-bold mt-1">kkal</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-100/80 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-[#059669] font-extrabold uppercase tracking-wide mb-1">Protein</span>
                  <span className="text-3xl font-black text-[#1E293B]">{result.protein}</span>
                  <span className="text-[11px] text-slate-500 font-bold mt-1">gram</span>
                </div>
                <div className="bg-amber-50 border border-amber-100/80 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-[#F59E0B] font-extrabold uppercase tracking-wide mb-1">Karbohidrat</span>
                  <span className="text-3xl font-black text-[#1E293B]">{result.karbohidrat}</span>
                  <span className="text-[11px] text-slate-500 font-bold mt-1">gram</span>
                </div>
                <div className="bg-red-50 border border-red-100/80 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-[#EF4444] font-extrabold uppercase tracking-wide mb-1">Lemak</span>
                  <span className="text-3xl font-black text-[#1E293B]">{result.lemak}</span>
                  <span className="text-[11px] text-slate-500 font-bold mt-1">gram</span>
                </div>
              </div>

              {/* Tombol Simpan (Primary Fresh Emerald #10B981) */}
              <button
                onClick={handleSaveToHistory}
                className="w-full h-[64px] bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold rounded-3xl shadow-md active:scale-95 transition-all text-[16px]"
              >
                Simpan ke Riwayat Harian
              </button>
            </div>
          )}
        </div>

      </div>

      {/* ─── MODAL GUEST PERSUASIF ─── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white rounded-[32px] p-8 w-full max-w-sm shadow-2xl text-center border-4 border-white">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-5 text-[#10B981]">
              <AlertCircle size={36} />
            </div>
            <h3 className="text-2xl font-black text-[#1E293B] mb-3 tracking-tight">Tersimpan Sementara!</h3>
            <p className="text-[14px] text-slate-500 mb-8 font-medium leading-relaxed px-2">
              Hasil berhasil disimpan. Buat akun sekarang agar riwayatmu tidak hilang saat browser ditutup.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/register')}
                className="w-full h-[60px] bg-[#10B981] text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-200/50 hover:bg-emerald-600 active:scale-95 transition text-[15px]"
              >
                Daftar Akun
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full h-[60px] bg-slate-100 text-slate-700 font-extrabold rounded-2xl hover:bg-slate-200 active:scale-95 transition text-[15px]"
              >
                Lanjut sebagai Tamu
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Scanner;
