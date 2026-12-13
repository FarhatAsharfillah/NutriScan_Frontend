import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Edit2, Search, X } from 'lucide-react';

const BoundingBoxesOverlay = ({ detectedItems, foodList, imgRef, onBboxFoodChange }) => {
  const [activeBbox, setActiveBbox] = useState(null); // { itemIdx, bboxIdx }
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!activeBbox) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveBbox(null);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBbox]);

  const activeItem = activeBbox ? detectedItems[activeBbox.itemIdx] : null;

  const filteredFoods = useMemo(() => {
    const list = Array.isArray(foodList) ? foodList : [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((f) =>
      String(f.nama_makanan || '').toLowerCase().includes(q)
    );
  }, [foodList, searchQuery]);

  const closePicker = () => {
    setActiveBbox(null);
    setSearchQuery('');
  };

  return (
    <>
      <div className="absolute inset-0 pointer-events-none z-20">
        {detectedItems.flatMap((item, itemIdx) =>
          (item.bboxes || []).map((box, bboxIdx) => {
            const img = imgRef?.current;
            const nw = img?.naturalWidth || img?.clientWidth || 640;
            const nh = img?.naturalHeight || img?.clientHeight || 640;
            const [x1, y1, x2, y2] = box;

            const leftPct = Math.max(0, Math.min(100, (x1 / nw) * 100));
            const topPct = Math.max(0, Math.min(100, (y1 / nh) * 100));
            const widthPct = Math.max(6, Math.min(100 - leftPct, ((x2 - x1) / nw) * 100));
            const heightPct = Math.max(6, Math.min(100 - topPct, ((y2 - y1) / nh) * 100));

            const isNearTop = topPct < 9;
            const isActive =
              activeBbox?.itemIdx === itemIdx && activeBbox?.bboxIdx === bboxIdx;

            return (
              <div
                key={`${item.id}-bbox-${bboxIdx}`}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${widthPct}%`,
                  height: `${heightPct}%`,
                }}
                className="absolute pointer-events-auto bbox-animate cursor-pointer group"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isActive) {
                    closePicker();
                  } else {
                    setSearchQuery('');
                    setActiveBbox({ itemIdx, bboxIdx });
                  }
                }}
              >
                <div
                  className={`w-full h-full border-2 rounded-xl transition-all shadow-[0_0_12px_rgba(16,185,129,0.35)] ${isActive
                      ? 'border-emerald-500 bg-emerald-500/25 ring-2 ring-emerald-400'
                      : 'border-emerald-400 bg-emerald-400/15 group-hover:bg-emerald-400/25 group-hover:border-emerald-500'
                    }`}
                >
                  {/* Chip Label */}
                  <span
                    className={`absolute ${isNearTop ? 'top-1.5' : '-top-6'
                      } left-1/2 -translate-x-1/2 whitespace-nowrap bg-emerald-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow flex items-center gap-1 max-w-[170px] truncate`}
                  >
                    <Edit2 size={9} className="shrink-0" />
                    <span className="truncate">
                      #{itemIdx + 1} {item.makanan?.nama_makanan ?? 'Lauk'}
                    </span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Portal Modal Koreksi Label Makanan (Anti-Terpotong di Desktop & Mobile) */}
      {activeBbox && activeItem && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={closePicker}
          >
            <div
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Modal */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 bg-slate-50/70">
                <div className="min-w-0 pr-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                    Ganti Label Deteksi #{activeBbox.itemIdx + 1}
                  </p>
                  <p className="text-sm font-extrabold text-slate-800 truncate">
                    Saat ini: {activeItem.makanan?.nama_makanan ?? 'Lauk'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closePicker}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 transition-colors"
                  aria-label="Tutup pilihan makanan"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Input Pencarian */}
              <div className="p-3 border-b border-slate-100">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ganti label makanan ini..."
                    autoFocus
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Daftar Makanan */}
              <div className="overflow-y-auto divide-y divide-slate-100 max-h-[52vh]">
                {filteredFoods.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400 font-medium">
                    Makanan tidak ditemukan.
                  </p>
                ) : (
                  filteredFoods.map((food) => {
                    const isSelected = food.id === activeItem.makanan?.id;
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => {
                          onBboxFoodChange(activeBbox.itemIdx, activeBbox.bboxIdx, food);
                          closePicker();
                        }}
                        className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors ${isSelected
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'hover:bg-slate-50 text-slate-800'
                          }`}
                      >
                        <span className="text-sm font-bold truncate pr-3">
                          {food.nama_makanan}
                        </span>
                        <span className="text-xs font-extrabold text-emerald-600 shrink-0">
                          {Math.round(Number(food.kalori) || 0)} kkal
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default BoundingBoxesOverlay;