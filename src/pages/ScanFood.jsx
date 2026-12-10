import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { PHASE } from '../constants/scanConfig';
import { useFoodScanner } from '../hooks/useFoodScanner';
import { ShimmerCard } from '../components/scan/ScanSkeleton';
import ScanViewport from '../components/scan/ScanViewport';
import ScanResultPanel from '../components/scan/ScanResultPanel';
import ScanGuideCard from '../components/scan/ScanGuideCard';
import ScanGuestModal from '../components/scan/ScanGuestModal';

/* ══════════════════════════════════════════════════════════════
   HALAMAN UTAMA — ScanFood
═══════════════════════════════════════════════════════════════ */
const ScanFood = () => {
  const {
    videoRef,
    canvasRef,
    fileInputRef,
    imgRef,
    phase,
    snapshot,
    camError,
    showGuestModal,
    foodList,
    healthConditions,
    isGuest,
    guestQuota,
    isGuestQuotaReached,
    guideShape,
    handleGuideShapeChange,
    saving,
    saveSuccess,
    saveError,
    detectedItems,
    addMenuOpen,
    setAddMenuOpen,
    statusIdx,
    stopStream,
    handleCaptureAnalyze,
    handleFileChange,
    handleReset,
    handleBeratChange,
    handleFoodChange,
    handleBboxFoodChange,
    handleRemoveItem,
    handleAddManual,
    totalNutrition,
    handleSave,
    navigate,
  } = useFoodScanner();

  const isLive       = phase === PHASE.LIVE;
  const isAnalyzing  = phase === PHASE.ANALYZING;
  const isResult     = phase === PHASE.RESULT;
  const isDenied     = phase === PHASE.DENIED;
  const isRequesting = phase === PHASE.REQUESTING;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col w-full select-none">
      {/* ════ CANVAS TERSEMBUNYI ════ */}
      <canvas ref={canvasRef} className="hidden pointer-events-none" aria-hidden="true" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        disabled={isGuestQuotaReached}
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* ════ HEADER ════ */}
      <header className="w-full bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between">
          <button
            onClick={() => { stopStream(); navigate('/'); }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 font-extrabold text-xs active:scale-95 transition-all"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
            <span className="hidden sm:inline">Kembali</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-base md:text-lg font-black text-[#1E293B] tracking-tight">Pindai Makanan</h1>
          </div>

          <button
            onClick={handleReset}
            disabled={isRequesting || (isLive && !snapshot)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 font-extrabold text-xs active:scale-95 transition-all disabled:opacity-40"
            aria-label="Reset / ulangi scan"
          >
            <RotateCcw size={15} strokeWidth={2.5} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </header>

      {/* ════ MAIN ════ */}
      <main className="flex-1 w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 md:px-8 py-5 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ─── KOLOM KIRI: KAMERA (Laptop: 7/12) ─── */}
          <ScanViewport
            videoRef={videoRef}
            imgRef={imgRef}
            fileInputRef={fileInputRef}
            snapshot={snapshot}
            camError={camError}
            isLive={isLive}
            isAnalyzing={isAnalyzing}
            isResult={isResult}
            isDenied={isDenied}
            isRequesting={isRequesting}
            saveSuccess={saveSuccess}
            statusIdx={statusIdx}
            detectedItems={detectedItems}
            foodList={foodList}
            isGuest={isGuest}
            guestQuota={guestQuota}
            isGuestQuotaReached={isGuestQuotaReached}
            guideShape={guideShape}
            onGuideShapeChange={handleGuideShapeChange}
            onBboxFoodChange={handleBboxFoodChange}
            onReset={handleReset}
            onCaptureAnalyze={handleCaptureAnalyze}
          />

          {/* ─── KOLOM KANAN: HASIL DETEKSI (Laptop: 5/12) ─── */}
          <div className="lg:col-span-5 flex flex-col gap-4">

            {/* Shimmer skeleton saat analyzing */}
            {isAnalyzing && (
              <div className="space-y-3 animate-fade-in">
                <ShimmerCard />
                <ShimmerCard />
              </div>
            )}

            {/* Panel Hasil */}
            {isResult && (
              <ScanResultPanel
                snapshot={snapshot}
                detectedItems={detectedItems}
                foodList={foodList}
                healthConditions={healthConditions}
                addMenuOpen={addMenuOpen}
                setAddMenuOpen={setAddMenuOpen}
                totalNutrition={totalNutrition}
                saveError={saveError}
                saving={saving}
                saveSuccess={saveSuccess}
                onReset={handleReset}
                onBeratChange={handleBeratChange}
                onFoodChange={handleFoodChange}
                onRemoveItem={handleRemoveItem}
                onAddManual={handleAddManual}
                onSave={handleSave}
              />
            )}

            {/* Panduan saat live/menunggu di desktop */}
            {!isResult && !isAnalyzing && <ScanGuideCard />}
          </div>

        </div>
      </main>

      {/* ════ MODAL GUEST ════ */}
      {showGuestModal && <ScanGuestModal onNavigate={navigate} />}
    </div>
  );
};

export default ScanFood;
