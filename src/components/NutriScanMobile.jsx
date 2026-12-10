import React, { useState, useMemo } from 'react';
import {
  Flame,
  Camera,
  Sparkles,
  Wheat,
  Beef,
  Droplets,
  Plus,
  Minus,
  Check,
  CheckCircle2,
  ScanLine,
  Home,
  History,
  BarChart3,
  User,
  Eye,
  EyeOff,
  Bell,
  ChevronRight,
  Utensils,
  RotateCcw,
  Zap,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN SYSTEM CONSTANTS
   Primary:   #10B981 (Fresh Emerald)
   Secondary: #FF6B35 (Warm Coral / CTA)
   Background:#F8FAFC (Slate Tint)
   Surface:   #FFFFFF (Card White)
   Text:      #1E293B (Deep Slate)
   Macros:    Protein (#059669), Karbohidrat (#F59E0B), Lemak (#EF4444)
───────────────────────────────────────────────────────────────────────────── */

// Densitas nutrisi dasar per 100g untuk Nasi Goreng Spesial
const BASE_NUTRITION_PER_100G = {
  kalori: 168,
  protein: 6.8,
  karbohidrat: 23.2,
  lemak: 5.4,
};

export default function NutriScanMobile() {
  // Navigation & Interactive states
  const [activeTab, setActiveTab] = useState('home');
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [portionGrams, setPortionGrams] = useState(250); // Default 1 serving (250g)
  const [isLogged, setIsLogged] = useState(false);
  const [isScanningSim, setIsScanningSim] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Metrik target kalori harian
  const dailyTarget = 2100;
  const currentConsumed = 1420;

  // Real-time calculated nutrition based on portion slider
  const currentItemNutrition = useMemo(() => {
    const factor = portionGrams / 100;
    return {
      kalori: Math.round(BASE_NUTRITION_PER_100G.kalori * factor),
      protein: +(BASE_NUTRITION_PER_100G.protein * factor).toFixed(1),
      karbohidrat: +(BASE_NUTRITION_PER_100G.karbohidrat * factor).toFixed(1),
      lemak: +(BASE_NUTRITION_PER_100G.lemak * factor).toFixed(1),
    };
  }, [portionGrams]);

  // Projected totals when item is logged
  const totalKaloriDenganScan = currentConsumed + (isLogged ? currentItemNutrition.kalori : 0);
  const progressPercent = Math.min(Math.round((totalKaloriDenganScan / dailyTarget) * 100), 100);
  const sisaKalori = Math.max(0, dailyTarget - totalKaloriDenganScan);

  // Daily macro goals
  const macros = [
    {
      id: 'protein',
      label: 'Protein',
      current: 78 + (isLogged ? currentItemNutrition.protein : 0),
      target: 120,
      unit: 'g',
      color: '#059669', // Emerald-600
      lightBg: 'bg-emerald-50',
      progressBg: 'bg-[#059669]',
      borderCol: 'border-emerald-200/70',
      Icon: Beef,
    },
    {
      id: 'karbohidrat',
      label: 'Karbohidrat',
      current: 154 + (isLogged ? currentItemNutrition.karbohidrat : 0),
      target: 230,
      unit: 'g',
      color: '#F59E0B', // Amber-500
      lightBg: 'bg-amber-50',
      progressBg: 'bg-[#F59E0B]',
      borderCol: 'border-amber-200/70',
      Icon: Wheat,
    },
    {
      id: 'lemak',
      label: 'Lemak',
      current: 44 + (isLogged ? currentItemNutrition.lemak : 0),
      target: 65,
      unit: 'g',
      color: '#EF4444', // Red-500
      lightBg: 'bg-red-50',
      progressBg: 'bg-[#EF4444]',
      borderCol: 'border-red-200/70',
      Icon: Droplets,
    },
  ];

  // Trigger brief simulation of scanning / recalculation
  const handleTriggerScan = () => {
    setIsScanningSim(true);
    setToastMessage('Memindai sensor kamera AI...');
    setTimeout(() => {
      setIsScanningSim(false);
      setToastMessage('Analisis AI Selesai: Nasi Goreng (91.2%)');
      setTimeout(() => setToastMessage(null), 3000);
    }, 1200);
  };

  const handleLogFood = () => {
    setIsLogged(true);
    setToastMessage(`Sukses! +${currentItemNutrition.kalori} kkal ditambahkan ke jurnal.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleResetLog = () => {
    setIsLogged(false);
    setToastMessage('Item dihapus dari jurnal konsumsi.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans antialiased flex justify-center selection:bg-[#10B981]/20">
      {/* Mobile-first viewport container (iPhone/Android width constraint) */}
      <div className="w-full max-w-md bg-[#F8FAFC] min-h-screen flex flex-col relative pb-28 shadow-2xl">

        {/* ── TOAST NOTIFICATION ────────────────────────────────────────── */}
        {toastMessage && (
          <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
            <div className="bg-[#1E293B] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-700/50 backdrop-blur-md">
              <Sparkles className="w-5 h-5 text-[#FF6B35] shrink-0 animate-pulse" />
              <p className="text-xs font-semibold leading-snug flex-1">{toastMessage}</p>
            </div>
          </div>
        )}

        {/* ── 1. HEADER SECTION ─────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 bg-[#F8FAFC]/90 backdrop-blur-md px-5 pt-4 pb-3 border-b border-slate-200/50">
          <div className="flex items-center justify-between">
            {/* User Info & Avatar */}
            <div className="flex items-center gap-3">
              <div className="relative group cursor-pointer">
                <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-[#10B981] to-[#FF6B35] shadow-sm">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
                    alt="User Avatar"
                    className="w-full h-full rounded-full object-cover border-2 border-white"
                  />
                </div>
                {/* Active Status Badge */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#10B981] border-2 border-white rounded-full shadow-xs" />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-base font-extrabold text-[#1E293B] tracking-tight">
                    Halo, Shidqul!
                  </h1>
                  <span className="text-sm">👋</span>
                </div>
                <p className="text-[11px] font-medium text-slate-500">
                  Target harianmu hampir tercapai
                </p>
              </div>
            </div>

            {/* Streak Counter Badge & Bell */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/60 rounded-full shadow-xs transition-transform active:scale-95 cursor-pointer">
                <Flame className="w-4 h-4 text-[#FF6B35] fill-[#FF6B35] animate-bounce" />
                <span className="text-xs font-black text-[#FF6B35] tracking-wide">
                  7 Hari
                </span>
              </div>

              <button
                aria-label="Notifications"
                className="w-9 h-9 rounded-full bg-white border border-slate-200/70 flex items-center justify-center text-slate-600 hover:text-[#10B981] hover:border-[#10B981]/40 transition shadow-xs"
              >
                <Bell className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* ── MAIN SCROLLABLE CONTENT ───────────────────────────────────── */}
        <main className="flex-1 px-5 pt-4 space-y-5">

          {/* ── 2. DASHBOARD PROGRES KALORI ───────────────────────────── */}
          <section className="bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
            {/* Header / Target indicator */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Target Harian
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-2xl font-black text-[#1E293B] tabular-nums tracking-tight">
                    {totalKaloriDenganScan.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    / {dailyTarget.toLocaleString()} kkal
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#10B981] border border-emerald-200/60">
                  <Zap className="w-3 h-3 fill-current" />
                  {sisaKalori} kkal tersisa
                </span>
                <p className="text-[10px] text-slate-400 mt-1 font-medium">
                  {progressPercent}% terpenuhi
                </p>
              </div>
            </div>

            {/* Bilah Progres Kalori */}
            <div className="space-y-1.5">
              <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 flex">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-emerald-500 to-[#059669] transition-all duration-700 ease-out shadow-xs"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium px-0.5">
                <span>0 kkal</span>
                <span>50%</span>
                <span>{dailyTarget} kkal</span>
              </div>
            </div>

            {/* Rincian Makro (Protein, Karbohidrat, Lemak) */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-700">Distribusi Makronutrisi</span>
                <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                  Realisasi gizi <ChevronRight className="w-3 h-3" />
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {macros.map((m) => {
                  const pct = Math.min(Math.round((m.current / m.target) * 100), 100);
                  const IconComponent = m.Icon;
                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-2xl border ${m.borderCol} ${m.lightBg} flex flex-col justify-between transition-all hover:shadow-xs`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-slate-700">
                          {m.label}
                        </span>
                        <IconComponent className="w-3.5 h-3.5" style={{ color: m.color }} />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-baseline justify-between text-xs font-black text-slate-800 tabular-nums">
                          <span>{Math.round(m.current)}</span>
                          <span className="text-[10px] font-medium text-slate-500">
                            /{m.target}{m.unit}
                          </span>
                        </div>

                        {/* Miniature Macro Progress Bar */}
                        <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${m.progressBg} transition-all duration-500`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <span className="text-[9px] font-bold block text-right text-slate-500">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ── 3. SCAN RESULT PREVIEW (AI INDONESIAN FOOD) ───────────── */}
          <section className="bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
            {/* Section Title & Toggle Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#1E293B]">
                    Hasil Pindaian AI
                  </h2>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Model R-DETR • Pengenalan Kuliner Nusantara
                  </p>
                </div>
              </div>

              {/* Toggle Bounding Boxes */}
              <button
                type="button"
                onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
                className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-xl transition border ${
                  showBoundingBoxes
                    ? 'bg-emerald-50 text-[#10B981] border-emerald-200'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
              >
                {showBoundingBoxes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Box</span>
              </button>
            </div>

            {/* Food Image Container with Bounding Boxes */}
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-200 group shadow-inner">
              <img
                src="https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
                alt="Nasi Goreng Spesial"
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  isScanningSim ? 'scale-105 brightness-110' : 'group-hover:scale-102'
                }`}
              />

              {/* Live Laser Scanner Line effect during simulation */}
              {isScanningSim && (
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#10B981]/25 to-transparent h-16 w-full animate-[pulse_1s_infinite] pointer-events-none" />
              )}

              {/* Overlay Gradient for readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

              {/* AI Detection Bounding Boxes */}
              {showBoundingBoxes && (
                <>
                  {/* Bounding Box 1: Nasi Goreng Spesial */}
                  <div
                    className="absolute top-[22%] left-[16%] w-[68%] h-[60%] border-2 border-[#10B981] rounded-xl pointer-events-none transition-all duration-300 shadow-[0_0_15px_rgba(16,185,129,0.35)]"
                  >
                    {/* Corner Reticles */}
                    <span className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-white rounded-tl" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-white rounded-tr" />
                    <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-white rounded-bl" />
                    <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-white rounded-br" />

                    {/* AI Label & Confidence Score */}
                    <div className="absolute -top-4 left-2 bg-[#10B981] text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-md flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Nasi Goreng 91.2%</span>
                    </div>
                  </div>

                  {/* Bounding Box 2: Telur Ceplok (Sub-component) */}
                  <div
                    className="absolute top-[32%] left-[34%] w-[32%] h-[30%] border border-dashed border-[#FF6B35] rounded-lg pointer-events-none"
                  >
                    <div className="absolute -bottom-3 right-1 bg-[#FF6B35] text-white text-[8px] font-bold px-1.5 py-0.2 rounded shadow-xs">
                      Telur Mata Sapi 96.4%
                    </div>
                  </div>
                </>
              )}

              {/* Bottom Badge inside image */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white pointer-events-none">
                <span className="text-xs font-bold drop-shadow-md flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5 text-[#10B981]" />
                  Nasi Goreng Spesial + Telur
                </span>
                <span className="bg-black/60 backdrop-blur-md text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20">
                  AI Confirmed
                </span>
              </div>
            </div>

            {/* Food Information & Real-time Serving Adjustment */}
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-black text-[#1E293B] leading-tight">
                    Nasi Goreng Spesial
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                      Tradisional Indo
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-[#10B981] border border-emerald-200/50 rounded-md">
                      ✓ Halal
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      Porsi Sedang
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xl font-black text-[#FF6B35] tabular-nums">
                    {currentItemNutrition.kalori}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 block">
                    kkal / porsi
                  </span>
                </div>
              </div>

              {/* Interactive Portion Slider */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Ukuran Porsi:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPortionGrams((prev) => Math.max(50, prev - 25))}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-black text-[#10B981] tabular-nums w-14 text-center">
                      {portionGrams} gram
                    </span>
                    <button
                      type="button"
                      onClick={() => setPortionGrams((prev) => Math.min(500, prev + 25))}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Range Track */}
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="25"
                  value={portionGrams}
                  onChange={(e) => setPortionGrams(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
                />
              </div>

              {/* Nutritional Details Cards */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
                  <span className="text-[10px] font-bold text-slate-500 block">Protein</span>
                  <span className="text-sm font-black text-[#059669] tabular-nums">
                    {currentItemNutrition.protein}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100 text-center">
                  <span className="text-[10px] font-bold text-slate-500 block">Karbo</span>
                  <span className="text-sm font-black text-[#F59E0B] tabular-nums">
                    {currentItemNutrition.karbohidrat}g
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-100 text-center">
                  <span className="text-[10px] font-bold text-slate-500 block">Lemak</span>
                  <span className="text-sm font-black text-[#EF4444] tabular-nums">
                    {currentItemNutrition.lemak}g
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-2">
                {!isLogged ? (
                  <button
                    type="button"
                    onClick={handleLogFood}
                    className="flex-1 py-3 px-4 rounded-2xl bg-[#FF6B35] hover:bg-[#e85b27] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(255,107,53,0.35)] transition-all active:scale-98"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    Simpan ke Jurnal Konsumsi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetLog}
                    className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Sudah Tercatat (Batalkan)
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTriggerScan}
                  disabled={isScanningSim}
                  title="Pindai Ulang Foto"
                  className="w-12 h-11 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 transition active:scale-95 shadow-xs"
                >
                  <RotateCcw className={`w-4 h-4 ${isScanningSim ? 'animate-spin text-[#10B981]' : ''}`} />
                </button>
              </div>
            </div>
          </section>

          {/* ── RECENT LOG SUMMARY HINT ──────────────────────────────────── */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow-xs">
                <ScanLine className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1E293B]">Scan Cepat 1-Ketukan</p>
                <p className="text-[10px] text-slate-500">Arahkan kamera ke piring untuk identifikasi instan</p>
              </div>
            </div>
            <button
              onClick={handleTriggerScan}
              className="text-xs font-bold text-[#10B981] hover:underline"
            >
              Uji Coba
            </button>
          </div>

        </main>

        {/* ── 4 & 5. DOCKED BOTTOM NAVIGATION WITH CENTER FAB ─────────── */}
        <div className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto pointer-events-none">
          {/* Outer container allows floating elements */}
          <div className="relative pointer-events-auto">

            {/* 4. PROMINENT WARM CORAL FLOATING ACTION BUTTON (FAB) */}
            <div className="absolute left-1/2 -translate-x-1/2 -top-7 z-50">
              <button
                type="button"
                onClick={handleTriggerScan}
                aria-label="Scan Indonesian Food"
                className="group relative flex items-center justify-center"
              >
                {/* Subtle Outer Glowing Pulse Ring */}
                <span className="absolute -inset-1 rounded-full bg-[#FF6B35]/30 animate-ping opacity-75 pointer-events-none" />

                {/* Main Coral Camera Button */}
                <div
                  className="
                    w-16 h-16 rounded-full
                    bg-gradient-to-tr from-[#FF6B35] to-[#ff8454]
                    border-[4px] border-white
                    shadow-[0_10px_25px_-3px_rgba(255,107,53,0.55)]
                    flex items-center justify-center text-white
                    transition-all duration-200
                    group-hover:scale-105 group-hover:shadow-[0_14px_28px_-3px_rgba(255,107,53,0.65)]
                    group-active:scale-95 group-active:brightness-95
                  "
                >
                  <Camera className="w-7 h-7 stroke-[2.2] group-hover:rotate-6 transition-transform" />
                </div>
              </button>
            </div>

            {/* 5. BOTTOM NAVIGATION BAR */}
            <nav className="bg-white/95 backdrop-blur-lg border-t border-slate-200/80 px-4 pt-2.5 pb-6 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] flex items-center justify-around">

              {/* Tab 1: Home */}
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-1 min-w-[52px] transition-colors ${
                  activeTab === 'home' ? 'text-[#10B981]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Home className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] font-bold">Home</span>
                {activeTab === 'home' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                )}
              </button>

              {/* Tab 2: History */}
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`flex flex-col items-center gap-1 min-w-[52px] transition-colors ${
                  activeTab === 'history' ? 'text-[#10B981]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <History className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] font-bold">Riwayat</span>
                {activeTab === 'history' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                )}
              </button>

              {/* Space reserved for center Floating Action Button */}
              <div className="w-14 h-6 flex flex-col items-center justify-end" aria-hidden="true">
                <span className="text-[10px] font-bold text-[#FF6B35] mt-6">Pindai</span>
              </div>

              {/* Tab 4: Analytics */}
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`flex flex-col items-center gap-1 min-w-[52px] transition-colors ${
                  activeTab === 'analytics' ? 'text-[#10B981]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <BarChart3 className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] font-bold">Statistik</span>
                {activeTab === 'analytics' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                )}
              </button>

              {/* Tab 5: Profile */}
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`flex flex-col items-center gap-1 min-w-[52px] transition-colors ${
                  activeTab === 'profile' ? 'text-[#10B981]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <User className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] font-bold">Profil</span>
                {activeTab === 'profile' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                )}
              </button>

            </nav>
          </div>
        </div>

      </div>
    </div>
  );
}
