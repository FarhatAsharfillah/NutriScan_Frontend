import React, { useState } from 'react';
import { Edit2 } from 'lucide-react';
import FoodSearchDropdown from './FoodSearchDropdown';

const BoundingBoxesOverlay = ({ detectedItems, foodList, imgRef, onBboxFoodChange }) => {
  const [activeBbox, setActiveBbox] = useState(null); // { itemIdx, bboxIdx }

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {detectedItems.flatMap((item, itemIdx) =>
        (item.bboxes || []).map((box, bboxIdx) => {
          const img = imgRef?.current;
          const nw = img?.naturalWidth || img?.clientWidth || 640;
          const nh = img?.naturalHeight || img?.clientHeight || 640;
          const [x1, y1, x2, y2] = box;

          const left   = `${Math.max(0, Math.min(100, (x1 / nw) * 100))}%`;
          const top    = `${Math.max(0, Math.min(100, (y1 / nh) * 100))}%`;
          const width  = `${Math.max(6, Math.min(100, ((x2 - x1) / nw) * 100))}%`;
          const height = `${Math.max(6, Math.min(100, ((y2 - y1) / nh) * 100))}%`;

          const isActive =
            activeBbox?.itemIdx === itemIdx && activeBbox?.bboxIdx === bboxIdx;

          return (
            <div
              key={`${item.id}-bbox-${bboxIdx}`}
              style={{ left, top, width, height }}
              className="absolute pointer-events-auto bbox-animate cursor-pointer group"
              onClick={(e) => {
                e.stopPropagation();
                setActiveBbox(isActive ? null : { itemIdx, bboxIdx });
              }}
            >
              <div
                className={`w-full h-full border-2 rounded-xl transition-all shadow-[0_0_12px_rgba(16,185,129,0.35)] ${
                  isActive
                    ? 'border-emerald-500 bg-emerald-500/25 ring-2 ring-emerald-400'
                    : 'border-emerald-400 bg-emerald-400/15 group-hover:bg-emerald-400/25 group-hover:border-emerald-500'
                }`}
              >
                {/* Chip Label */}
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-emerald-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow flex items-center gap-1 max-w-[160px] truncate">
                  <Edit2 size={9} />
                  #{itemIdx + 1} {item.makanan?.nama_makanan ?? 'Lauk'}
                </span>
              </div>

              {/* Dropdown Koreksi Label via Bounding Box */}
              {isActive && (
                <div
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-2 pointer-events-auto z-30"
                  onClick={(e) => e.stopPropagation()}
                >
                  <FoodSearchDropdown
                    foodList={foodList}
                    placeholder="Ganti label makanan ini..."
                    onSelect={(f) => {
                      onBboxFoodChange(itemIdx, bboxIdx, f);
                      setActiveBbox(null);
                    }}
                    onClose={() => setActiveBbox(null)}
                  />
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default BoundingBoxesOverlay;
