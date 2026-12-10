import React, { useState } from 'react';
import {
  Flame, Wheat, Beef, Droplets,
  X, Edit2, AlertTriangle,
} from 'lucide-react';
import {
  calcTotalGram,
  calcNutrition,
  evaluateFoodWarnings,
  MAX_GRAM_PER_CARD,
} from '../../utils/nutrition';
import NutriBadge from '../common/NutriBadge';
import WeightStepper from './WeightStepper';
import FoodSearchDropdown from './FoodSearchDropdown';

const DetectedItemCard = ({
  item, index, foodList, healthConditions = [], duplicateNumber = null,
  onBeratChange, onFoodChange, onRemove,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const maxBerat   = Math.min(2000, MAX_GRAM_PER_CARD);
  const totalBerat = calcTotalGram(item.beratGram);

  // Rumus selaras backend: rasio = totalGram / 100, dibulatkan 2 desimal
  const nutrition = calcNutrition(item.makanan, item.beratGram);
  const warnings  = evaluateFoodWarnings(item.makanan, nutrition, healthConditions);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4 space-y-3.5">
      {/* Header kartu */}
      <div className="flex items-start gap-2.5">
        <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
          {index + 1}
        </span>

        {/* Nama makanan + tombol edit dropdown */}
        <div className="flex-1 relative">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setEditOpen((o) => !o)}
              className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 hover:text-emerald-600 transition-colors text-left"
            >
              <span className="truncate max-w-[190px] sm:max-w-xs">
                {item.makanan?.nama_makanan ?? '—'}
                {duplicateNumber ? ` #${duplicateNumber}` : ''}
              </span>
              <Edit2 size={12} className="text-slate-400 hover:text-emerald-500 shrink-0" />
            </button>
          </div>

          {/* Basis nutrisi per 100g */}
          {item.makanan && (
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">
              Basis: {Number(item.makanan.kalori ?? 0).toFixed(0)} kkal / 100g
            </p>
          )}

          {/* Peringatan kondisi kesehatan / alergi */}
          {warnings.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {warnings.map((warn) => {
                const isAllergy = warn.startsWith('Peringatan Alergi:');
                return (
                  <span
                    key={warn}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-bold ${
                      isAllergy
                        ? 'bg-red-50 border-red-200/80 text-red-700'
                        : 'bg-amber-50 border-amber-200/80 text-amber-800'
                    }`}
                  >
                    <AlertTriangle
                      size={11}
                      className={`${isAllergy ? 'text-red-500' : 'text-amber-600'} shrink-0`}
                    />
                    <span>{warn}</span>
                  </span>
                );
              })}
            </div>
          )}

          {/* Dropdown search koreksi label */}
          {editOpen && (
            <FoodSearchDropdown
              foodList={foodList}
              placeholder="Ganti menu makanan..."
              className="top-full left-0 mt-2"
              onSelect={(f) => {
                onFoodChange(index, f);
                setEditOpen(false);
              }}
              onClose={() => setEditOpen(false)}
            />
          )}
        </div>

        {/* Tombol hapus kartu */}
        <button
          onClick={() => onRemove(index)}
          className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 active:scale-90 transition-all shrink-0"
          aria-label="Hapus item makanan"
          title="Hapus dari daftar"
        >
          <X size={13} className="text-red-400" />
        </button>
      </div>

      {/* ── Kontrol Takaran Berat Per Item (g) dengan Stepper Kelipatan 10g ── */}
      <div className="flex items-center justify-between bg-emerald-50/50 rounded-lg p-2.5 px-3.5 border border-emerald-100/90">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-800">Takaran Per Item</span>
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[9px] font-extrabold uppercase tracking-wider">
              Gram
            </span>
          </div>
          <span className="text-[10px] text-emerald-700/80 font-medium mt-0.5">
            Berat satu sajian (±10g / ketik langsung)
          </span>
        </div>
        <WeightStepper
          value={item.beratGram ?? 100}
          maxGram={maxBerat}
          onChange={(newVal) => onBeratChange(index, newVal)}
        />
      </div>

      {/* ── Ringkasan Total Berat Sajian Dinamis ── */}
      <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 font-medium bg-slate-50/50 rounded-lg py-1.5 px-3 border border-slate-100">
        <span>Kalkulasi Porsi:</span>
        <span className="font-bold text-slate-700">
          Total saji: <span className="text-emerald-600 font-extrabold">{totalBerat}g</span>
        </span>
      </div>

      {/* Nutrisi badge real-time */}
      <div className="flex gap-1.5">
        <NutriBadge label="Kalori"  value={nutrition.kalori}      unit="kkal" Icon={Flame}    bg="bg-emerald-50" text="text-emerald-600" />
        <NutriBadge label="Karbo"   value={nutrition.karbohidrat} unit="g"    Icon={Wheat}    bg="bg-amber-50"   text="text-amber-500" />
        <NutriBadge label="Protein" value={nutrition.protein}     unit="g"    Icon={Beef}     bg="bg-teal-50"    text="text-teal-600" />
        <NutriBadge label="Lemak"   value={nutrition.lemak}       unit="g"    Icon={Droplets} bg="bg-red-50"     text="text-red-500" />
      </div>
    </div>
  );
};

export default DetectedItemCard;
