import React from 'react';
import {
  RotateCcw, Flame, Wheat, Beef, Droplets,
  CheckCircle2, X, AlertCircle, PlusCircle,
} from 'lucide-react';
import Spinner from '../common/Spinner';
import NutriBadge from '../common/NutriBadge';
import DetectedItemCard from './DetectedItemCard';
import FoodSearchDropdown from './FoodSearchDropdown';

const getDuplicateNumbers = (detectedItems) => {
  const getKey = (item) =>
    item.makanan?.id
      ? `id:${item.makanan.id}`
      : `name:${(item.makanan?.nama_makanan || '').toLowerCase()}`;

  const totals = new Map();
  detectedItems.forEach((item) => {
    const k = getKey(item);
    totals.set(k, (totals.get(k) || 0) + 1);
  });

  const seen = new Map();
  return detectedItems.map((item) => {
    const k = getKey(item);
    if ((totals.get(k) || 0) <= 1) return null;
    const next = (seen.get(k) || 0) + 1;
    seen.set(k, next);
    return next;
  });
};

const ScanResultPanel = ({
  snapshot,
  detectedItems,
  foodList,
  healthConditions = [],
  addMenuOpen,
  setAddMenuOpen,
  totalNutrition,
  saveError,
  saving,
  saveSuccess,
  onReset,
  onBeratChange,
  onFoodChange,
  onRemoveItem,
  onAddManual,
  onSave,
}) => {
  const duplicateNumbers = getDuplicateNumbers(detectedItems);

  return (
  <div className="space-y-4 animate-slide-up">

    {/* Header panel */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">✓</span>
        <h2 className="text-base font-black text-[#1E293B]">Hasil Deteksi Makanan</h2>
      </div>
      <button
        onClick={onReset}
        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
        aria-label="Scan ulang"
      >
        <X size={15} className="text-slate-500" />
      </button>
    </div>

    {/* Thumbnail snapshot */}
    {snapshot && (
      <div className="flex items-center gap-3 p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
        <img src={snapshot} alt="Snapshot" className="w-14 h-14 rounded-lg object-cover flex-shrink-0 border border-slate-200" />
        <div>
          <p className="text-xs font-bold text-[#1E293B]">Foto berhasil diproses</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {detectedItems.length} item makanan terdeteksi
          </p>
        </div>
      </div>
    )}

    {/* Daftar kartu item makanan */}
    {detectedItems.length === 0 ? (
      <div className="text-center py-8 text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
        <p className="text-sm font-medium">Tidak ada item terdeteksi.</p>
        <p className="text-xs mt-1">Gunakan tombol &quot;+ Tambah Makanan&quot; di bawah.</p>
      </div>
    ) : (
      <div className="space-y-3">
        {detectedItems.map((item, i) => (
          <DetectedItemCard
            key={item.id}
            item={item}
            index={i}
            foodList={foodList}
            healthConditions={healthConditions}
            duplicateNumber={duplicateNumbers[i]}
            onBeratChange={onBeratChange}
            onFoodChange={onFoodChange}
            onRemove={onRemoveItem}
          />
        ))}
      </div>
    )}

    {/* Tombol + Tambah Makanan Manual */}
    <div className="relative">
      <button
        onClick={() => setAddMenuOpen((o) => !o)}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-lg border-2 border-dashed border-emerald-300 text-emerald-600 font-bold text-sm hover:bg-emerald-50 active:scale-[0.98] transition-all bg-white"
      >
        <PlusCircle size={18} />
        + Tambah Makanan
      </button>
      {addMenuOpen && (
        <FoodSearchDropdown
          foodList={foodList}
          placeholder="Cari & tambah menu makanan..."
          className="top-full left-0 right-0 w-full mt-2"
          onSelect={onAddManual}
          onClose={() => setAddMenuOpen(false)}
        />
      )}
    </div>

    {/* Ringkasan Total Nutrisi (Real-Time) */}
    {detectedItems.length > 0 && (
      <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Konsumsi</p>
          <span className="text-[11px] font-extrabold text-emerald-600">
            {detectedItems.length} total item
          </span>
        </div>
        <div className="flex gap-1.5">
          <NutriBadge label="Kalori"  value={totalNutrition.kalori}      unit="kkal" Icon={Flame}    bg="bg-emerald-50" text="text-emerald-600" />
          <NutriBadge label="Karbo"   value={totalNutrition.karbohidrat} unit="g"    Icon={Wheat}    bg="bg-amber-50"   text="text-amber-500" />
          <NutriBadge label="Protein" value={totalNutrition.protein}     unit="g"    Icon={Beef}     bg="bg-teal-50"    text="text-teal-600" />
          <NutriBadge label="Lemak"   value={totalNutrition.lemak}       unit="g"    Icon={Droplets} bg="bg-red-50"     text="text-red-500" />
        </div>
      </div>
    )}

    {/* Error simpan */}
    {saveError && (
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200">
        <AlertCircle size={15} className="text-red-400 shrink-0" />
        <p className="text-xs text-red-600">{saveError}</p>
      </div>
    )}

    {/* Tombol Simpan ke Log Konsumsi */}
    <button
      onClick={onSave}
      disabled={saving || saveSuccess || detectedItems.length === 0}
      className={`w-full py-3.5 rounded-lg font-extrabold text-white text-sm shadow-md transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 ${
        saveSuccess
          ? 'bg-emerald-500'
          : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-60 disabled:cursor-not-allowed'
      }`}
    >
      {saveSuccess ? (
        <><CheckCircle2 size={18} /> Tersimpan! Kembali ke Dashboard...</>
      ) : saving ? (
        <><Spinner size="h-4 w-4" color="text-white" /> Menyimpan ke Riwayat...</>
      ) : (
        'Simpan ke Log Konsumsi'
      )}
    </button>

    {/* Scan ulang */}
    <button
      onClick={onReset}
      className="w-full py-3 rounded-lg border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 active:scale-95 transition-all flex items-center justify-center gap-2 bg-white"
    >
      <RotateCcw size={15} /> Scan Makanan Lain
    </button>
  </div>
  );
};

export default ScanResultPanel;
