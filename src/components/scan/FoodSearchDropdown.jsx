import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X } from 'lucide-react';

const FoodSearchDropdown = ({ foodList, onSelect, onClose, placeholder = 'Cari makanan...', className = '' }) => {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const filtered = useMemo(() =>
    q.trim()
      ? foodList.filter((f) => f.nama_makanan?.toLowerCase().includes(q.toLowerCase())).slice(0, 20)
      : foodList.slice(0, 20),
    [q, foodList]
  );

  return (
    <div className={`absolute z-50 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden w-72 sm:w-80 ${className}`}>
      {/* Search input */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-100 bg-slate-50">
        <Search size={15} className="text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="flex-1 text-xs bg-transparent outline-none text-slate-700 placeholder:text-slate-400 font-medium"
        />
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-200/70 transition">
          <X size={14} className="text-slate-400" />
        </button>
      </div>
      {/* Results */}
      <div className="max-h-52 overflow-y-auto overscroll-contain divide-y divide-slate-50">
        {filtered.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-6">Tidak ditemukan</p>
        ) : (
          filtered.map((f) => (
            <button
              key={f.id}
              type="button"
              onMouseDown={() => onSelect(f)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 hover:bg-emerald-50 active:bg-emerald-100 transition-colors text-left group"
            >
              <span className="text-xs font-bold text-slate-700 group-hover:text-emerald-700 truncate pr-2">
                {f.nama_makanan}
              </span>
              <span className="text-[11px] text-emerald-600 font-extrabold shrink-0">
                {Number(f.kalori ?? 0).toFixed(0)} kkal
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default FoodSearchDropdown;
