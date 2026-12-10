import React from 'react';
import { Minus, Plus } from 'lucide-react';

const WeightStepper = ({ value, maxGram = 2000, onChange }) => {
  const effectiveMax = Math.max(10, Math.min(2000, Number(maxGram) || 2000));
  const numVal = Number(value) || 0;

  return (
    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-emerald-200/90 shadow-2xs">
      <button
        type="button"
        onClick={() => onChange(Math.max(10, Math.min(effectiveMax, numVal - 10)))}
        disabled={numVal <= 10}
        className="w-7 h-7 rounded-lg bg-emerald-50/70 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center active:scale-90 transition disabled:opacity-30 disabled:hover:bg-emerald-50/70 disabled:hover:text-emerald-700 disabled:cursor-not-allowed"
        aria-label="Kurangi 10 gram"
        title={numVal <= 10 ? 'Minimal 10g' : 'Kurangi 10g'}
      >
        <Minus size={13} strokeWidth={2.5} />
      </button>

      <div className="flex items-center justify-center px-1">
        <input
          type="number"
          min="10"
          max={effectiveMax}
          step="10"
          value={value}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '') {
              onChange('');
            } else {
              const n = parseInt(val, 10);
              onChange(isNaN(n) ? 10 : Math.min(effectiveMax, Math.max(1, n)));
            }
          }}
          onBlur={() => {
            const n = parseInt(value, 10);
            onChange(isNaN(n) || n < 10 ? 10 : Math.min(effectiveMax, n));
          }}
          className="w-11 text-center text-xs font-black text-slate-800 bg-transparent outline-none focus:bg-emerald-50/60 rounded py-0.5 tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          title="Klik untuk ketik berat (gram)"
        />
        <span className="text-[11px] font-bold text-emerald-600 -ml-0.5 select-none">g</span>
      </div>

      <button
        type="button"
        onClick={() => onChange(Math.min(effectiveMax, numVal + 10))}
        disabled={numVal >= effectiveMax}
        className="w-7 h-7 rounded-lg bg-emerald-50/70 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center active:scale-90 transition disabled:opacity-30 disabled:hover:bg-emerald-50/70 disabled:hover:text-emerald-700 disabled:cursor-not-allowed"
        aria-label="Tambah 10 gram"
        title={numVal >= effectiveMax ? `Maksimal ${effectiveMax}g` : 'Tambah 10g'}
      >
        <Plus size={13} strokeWidth={2.5} />
      </button>
    </div>
  );
};

export default WeightStepper;
