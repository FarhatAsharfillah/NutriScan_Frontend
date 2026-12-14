import React from 'react';
import { TrendingUp } from 'lucide-react';

const HistorySummaryCard = ({ onOpenAnalytics, activeTab = 'Minggu Ini', periodLabel = '', stats = {} }) => {
  const {
    totalKalori = 0,
    avgDailyKalori = 0,
    mealCount = 0,
    activeDays = 0,
  } = stats;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200/80 mt-1">
      <div className="flex justify-between items-start pb-5">
        <div>
          <p className="text-[11px] text-slate-500 font-semibold mb-1">Rata-rata / Hari Tercatat</p>
          <p className="text-[24px] font-black text-[#1E293B] tracking-tight leading-none">
            {avgDailyKalori.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#10B981] font-semibold mt-1">kkal/hari</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-slate-500 font-semibold mb-1">Total {periodLabel || activeTab}</p>
          <p className="text-[24px] font-black text-[#1E293B] tracking-tight leading-none">
            {totalKalori.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#10B981] font-semibold mt-1">kkal total</p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5 flex justify-between items-start">
        <div>
          <p className="text-[20px] font-black text-[#1E293B] tracking-tight leading-none mb-1">
            {mealCount}
          </p>
          <p className="text-[11px] text-slate-500 font-semibold">Kali Makan Dicatat</p>
        </div>
        <div className="text-right">
          <p className="text-[20px] font-black text-[#10B981] tracking-tight leading-none mb-1">
            {activeDays} hari tercatat
          </p>
          <p className="text-[11px] text-slate-500 font-semibold">Hari Aktif</p>
        </div>
      </div>

      {/* Quick CTA - Mobile Only */}
      <button
        onClick={onOpenAnalytics}
        className="lg:hidden mt-5 w-full py-3 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center gap-2 text-[#10B981] font-extrabold text-[12px] hover:bg-emerald-100 active:scale-95 transition-all"
      >
        <TrendingUp size={15} strokeWidth={2.5} />
        Lihat Analitik Lengkap
      </button>
    </div>
  );
};

export default HistorySummaryCard;