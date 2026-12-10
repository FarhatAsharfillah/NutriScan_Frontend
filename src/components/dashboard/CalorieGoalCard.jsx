import React from 'react';

const CalorieGoalCard = ({ totalKalori, targetKalori, pctKalori, remainingKalori }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm relative overflow-hidden border border-slate-200/70">
    <div className="flex justify-between items-start mb-6 relative z-10">
      <div>
        <p className="text-xs text-slate-500 font-semibold mb-1 tracking-wide">Target Kalori Harian</p>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[32px] font-black text-[#1E293B] tracking-tight">{Math.round(totalKalori)}</span>
          <span className="text-slate-400 font-semibold text-sm">/ {targetKalori} kkal</span>
        </div>
      </div>
      <div className="w-[52px] h-[52px] bg-emerald-50 text-[#10B981] border border-emerald-200/60 rounded-full flex items-center justify-center shadow-xs">
        <span className="font-extrabold text-[13px]">{pctKalori}%</span>
      </div>
    </div>

    {/* Progress Bar */}
    <div className="w-full h-3 bg-slate-100 rounded-full mb-3 overflow-hidden shadow-inner relative z-10">
      <div
        className="h-full bg-gradient-to-r from-[#10B981] to-[#059669] rounded-full transition-all duration-1000 shadow-xs"
        style={{ width: `${pctKalori}%` }}
      />
    </div>

    <div className="flex justify-between text-[11px] font-bold relative z-10 px-1">
      <span className="text-[#10B981]">{Math.round(remainingKalori)} kkal tersisa</span>
      <span className="text-slate-400">{pctKalori}% dari target</span>
    </div>
  </div>
);

export default CalorieGoalCard;
