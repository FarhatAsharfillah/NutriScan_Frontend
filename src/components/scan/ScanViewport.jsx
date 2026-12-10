import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Upload, X, ZoomIn, WifiOff, Circle, Square, EyeOff, AlertTriangle } from 'lucide-react';
import { SCAN_STATUS_STEPS } from '../../constants/scanConfig';
import Spinner from '../common/Spinner';
import PlateGuideOverlay from './PlateGuideOverlay';
import BoundingBoxesOverlay from './BoundingBoxesOverlay';

const INSECURE_CONTEXT_CAM_MSG =
  'Akses kamera live memerlukan koneksi HTTPS. Jalankan mode HTTPS atau ketuk tombol Upload / Kamera di bawah.';

const getDeniedCameraMessage = (camError) => {
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return INSECURE_CONTEXT_CAM_MSG;
  }
  return camError;
};

const GUIDE_SHAPE_OPTIONS = [
  { id: 'circle', label: 'Bulat',         Icon: Circle },
  { id: 'square', label: 'Kotak',         Icon: Square },
  { id: 'none',   label: 'Tanpa Bingkai', Icon: EyeOff },
];

const ScanViewport = ({
  videoRef,
  imgRef,
  fileInputRef,
  snapshot,
  camError,
  isLive,
  isAnalyzing,
  isResult,
  isDenied,
  isRequesting,
  saveSuccess,
  statusIdx,
  detectedItems,
  foodList,
  isGuest = false,
  guestQuota = { remaining: 5, limit: 5 },
  isGuestQuotaReached = false,
  guideShape = 'circle',
  onGuideShapeChange,
  onBboxFoodChange,
  onReset,
  onCaptureAnalyze,
}) => (
  <div className="lg:col-span-7 flex flex-col gap-4">

    {/* Badge kuota scan harian Mode Tamu */}
    {isGuest && (
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
            isGuestQuotaReached
              ? 'bg-red-50 border-red-200/80 text-red-700'
              : 'bg-slate-100 border-slate-200/80 text-slate-700'
          }`}
        >
          Sisa kuota tamu: {guestQuota?.remaining ?? 0}/{guestQuota?.limit ?? 5} scan hari ini
        </span>
      </div>
    )}

    {/* FRAME BIDIK / VIEWPORT */}
    <div className="relative w-full rounded-xl overflow-hidden bg-black shadow-lg flex items-center justify-center aspect-square lg:aspect-[4/3] max-h-[500px]">

      {/* Live video */}
      <video
        ref={videoRef}
        className={`absolute inset-0 z-0 w-full h-full object-cover pointer-events-none transition-opacity duration-300 ${
          isLive ? 'opacity-100' : 'opacity-0'
        }`}
        autoPlay playsInline muted
      />

      {/* Snapshot + Seluruh Bounding Boxes Terdeteksi */}
      {snapshot && !isLive && (
        <div className="absolute inset-0 z-10 w-full h-full">
          <img
            ref={imgRef}
            src={snapshot}
            alt="Foto yang diambil"
            className="w-full h-full object-cover"
          />
          {/* Render Bounding Boxes interaktif di atas foto */}
          {isResult && (
            <BoundingBoxesOverlay
              detectedItems={detectedItems}
              foodList={foodList}
              imgRef={imgRef}
              onBboxFoodChange={onBboxFoodChange}
            />
          )}
        </div>
      )}

      {/* Shimmer + teks status dinamis saat analyzing */}
      {isAnalyzing && (
        <div className="absolute inset-0 z-20 bg-black/55 backdrop-blur-xs flex flex-col items-center justify-center gap-5">
          <div className="w-full h-full absolute inset-0 shimmer-overlay" />
          <div className="relative z-30 flex flex-col items-center gap-3">
            <div className="relative">
              <Spinner size="h-14 w-14" color="text-emerald-400" />
              <ZoomIn size={22} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="text-center px-4">
              <p className="text-white font-black text-sm transition-all duration-500">
                {SCAN_STATUS_STEPS[statusIdx]}
              </p>
              <div className="flex justify-center gap-1.5 mt-2">
                {SCAN_STATUS_STEPS.map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                      i === statusIdx ? 'bg-emerald-400 scale-125' : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Requesting */}
      {isRequesting && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center gap-4 bg-[#1a1a1a]">
          <Spinner size="h-10 w-10" color="text-emerald-400" />
          <p className="text-white/70 text-sm font-medium">Mengakses kamera...</p>
        </div>
      )}

      {/* Denied */}
      {isDenied && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center gap-4 bg-[#1a1a1a] px-6 text-center">
          <div className="w-16 h-16 rounded-lg bg-red-500/20 flex items-center justify-center">
            <WifiOff size={30} className="text-red-400" />
          </div>
          <div>
            <p className="text-white font-bold text-sm mb-1">Kamera Tidak Tersedia</p>
            <p className="text-white/50 text-xs leading-relaxed max-w-xs">{getDeniedCameraMessage(camError)}</p>
          </div>
          <button
            type="button"
            disabled={isGuestQuotaReached}
            onClick={() => !isGuestQuotaReached && fileInputRef.current?.click()}
            className="pointer-events-auto relative z-20 flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg px-5 py-2.5 text-white text-xs font-semibold transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Upload size={15} /> Upload dari File / Galeri
          </button>
        </div>
      )}

      {/* Framing & panduan bingkai kamera — tampil selama viewfinder aktif sebelum hasil */}
      {!isResult && !isAnalyzing && <PlateGuideOverlay guideShape={guideShape} />}

      {/* Bar kontrol atas viewfinder: LIVE badge & pemilih bingkai panduan */}
      {!isResult && !isAnalyzing && (
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-40 pointer-events-none">
          {isLive ? (
            <div className="pointer-events-auto flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white text-[11px] font-bold tracking-wide">LIVE</span>
            </div>
          ) : (
            <div />
          )}

          <div
            role="group"
            aria-label="Pilih bentuk bingkai panduan kamera"
            className="pointer-events-auto relative z-40 flex items-center gap-0.5 bg-black/60 backdrop-blur-sm border border-white/20 rounded-full p-1 shadow-md"
          >
            {GUIDE_SHAPE_OPTIONS.map(({ id, label, Icon }) => {
              const active = guideShape === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onGuideShapeChange?.(id)}
                  aria-pressed={active}
                  className={`pointer-events-auto cursor-pointer flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all active:scale-95 ${
                    active
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/15'
                  }`}
                >
                  <Icon size={12} strokeWidth={2.4} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tombol hapus foto */}
      {snapshot && isResult && (
        <button
          onClick={onReset}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-black/60 backdrop-blur-sm flex items-center justify-center hover:bg-black/80 transition-colors z-30"
          aria-label="Hapus foto"
        >
          <X size={16} className="text-white" />
        </button>
      )}
    </div>

    {/* Pesan batas kuota tamu tercapai */}
    {!isResult && isGuestQuotaReached && (
      <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs font-semibold text-amber-900 leading-relaxed">
            Batas 5x pindai harian mode tamu sudah tercapai. Daftar atau login untuk melanjutkan pindai makanan tanpa batas harian.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
          >
            Daftar
          </Link>
        </div>
      </div>
    )}

    {/* TOMBOL CAPTURE & ANALYZE */}
    {!isResult && (
      <div className="flex items-center gap-3 w-full">
        <button
          type="button"
          onClick={() => !isGuestQuotaReached && fileInputRef.current?.click()}
          disabled={isGuestQuotaReached || isAnalyzing}
          className="w-16 h-16 flex-shrink-0 flex items-center justify-center bg-white border border-slate-200/80 rounded-xl shadow-sm hover:bg-slate-50 active:scale-95 transition-all group disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-white"
          aria-label="Upload dari Galeri atau File"
          title={isGuestQuotaReached ? 'Batas kuota scan tamu tercapai' : 'Upload foto makanan dari perangkat'}
        >
          <Upload size={22} className="text-gray-700 group-hover:text-emerald-600 transition-colors" strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={onCaptureAnalyze}
          disabled={!isLive || isAnalyzing || saveSuccess || isGuestQuotaReached}
          className="flex-1 flex items-center justify-center gap-3 bg-[#FF6B35] hover:bg-[#e85b27] text-white rounded-xl shadow-md shadow-orange-300/30 h-16 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <Spinner size="h-5 w-5" color="text-white" />
              <span className="text-base font-semibold">Menganalisis Makanan...</span>
            </>
          ) : isGuestQuotaReached ? (
            <span className="text-base font-semibold">Kuota Scan Tamu Habis (5/5)</span>
          ) : isDenied ? (
            <span className="text-base font-semibold">Kamera Dinonaktifkan</span>
          ) : (
            <>
              <Camera size={24} className="text-white" strokeWidth={2.2} />
              <span className="text-[17px] font-extrabold">Ambil Foto &amp; Hitung Nutrisi</span>
            </>
          )}
        </button>
      </div>
    )}

    {/* Status bar info desktop */}
    <div className="hidden lg:flex items-center text-xs text-slate-500 bg-white border border-slate-200/70 rounded-xl p-3.5 px-5 shadow-2xs">
      <span className="font-semibold flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        Mode Kamera Aktif: Posisikan seluruh piring di dalam bingkai panduan
      </span>
    </div>
  </div>
);

export default ScanViewport;
