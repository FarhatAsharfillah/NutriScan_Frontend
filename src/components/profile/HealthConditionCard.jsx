import React from 'react';
import { Heart } from 'lucide-react';

const HealthConditionCard = ({ healthConditions, onOpen }) => (
  <div
    className="bg-white rounded-xl p-6 shadow-xs border border-slate-100 flex items-center justify-between hover:shadow-sm transition-all cursor-pointer group"
    onClick={onOpen}
  >
    <div className="flex items-center gap-5">
      <div className="w-14 h-14 bg-red-50 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
        <Heart size={26} className="text-[#EF4444] fill-red-200" />
      </div>
      <div>
        <h3 className="text-[16px] font-black text-[#1E293B]">Kondisi Kesehatan</h3>
        {healthConditions.length === 0 ? (
          <p className="text-xs font-bold text-slate-400 mt-1">Belum diatur</p>
        ) : (
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {healthConditions.slice(0, 3).map((item) => (
              <span
                key={item}
                className="px-2.5 py-0.5 bg-emerald-50 text-[#10B981] border border-emerald-200/60 rounded-lg text-[10px] font-bold"
              >
                {item}
              </span>
            ))}
            {healthConditions.length > 3 && (
              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold">
                +{healthConditions.length - 3} lainnya
              </span>
            )}
          </div>
        )}
      </div>
    </div>
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      className="px-5 py-2.5 bg-[#FF6B35] hover:bg-[#e85b27] text-white text-xs font-extrabold rounded-lg shadow-xs transition-colors shrink-0"
    >
      Atur
    </button>
  </div>
);

export default HealthConditionCard;
