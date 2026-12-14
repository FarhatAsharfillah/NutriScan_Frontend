import React from 'react';
import { Flame } from 'lucide-react';

const HealthStatsSection = ({ stats = {} }) => {
  const { streak = 0, avgKalori = 0, todayMealCount = 0 } = stats;

  return (
    <div>
      <h2 className="text-[13px] font-black mb-3 px-1 text-[#1E293B]">Statistik Kesehatan</h2>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-xs">
          <span className="text-2xl font-bold text-orange-500 mb-1 flex items-center gap-1">
            <Flame size={20} className="text-orange-500 fill-orange-500 inline" /> {streak}
          </span>
          <span className="text-xs text-slate-400 leading-tight">hari</span>
          <span className="text-xs font-medium text-slate-500 leading-tight">Beruntun</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-xs">
          <span className="text-2xl font-bold text-slate-900 mb-1">
            {avgKalori.toLocaleString('id-ID')}
          </span>
          <span className="text-xs text-slate-400 leading-tight">kkal</span>
          <span className="text-xs font-medium text-slate-500 leading-tight">Rata-rata Kalori</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col items-center justify-center text-center shadow-xs">
          <span className="text-2xl font-bold text-emerald-500 mb-1">
            {todayMealCount}
          </span>
          <span className="text-xs text-slate-400 leading-tight">kali makan</span>
          <span className="text-xs font-medium text-slate-500 leading-tight">Dicatat Hari Ini</span>
        </div>
      </div>
    </div>
  );
};

export default HealthStatsSection;