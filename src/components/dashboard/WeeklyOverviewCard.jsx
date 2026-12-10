import React from 'react';

const FALLBACK_DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const WeeklyOverviewCard = ({ weeklyChart = [], targetKalori = 2000 }) => {
  const days = weeklyChart.length > 0
    ? weeklyChart
    : FALLBACK_DAYS.map((day) => ({ day, kkal: 0, isToday: false }));
  const target = Number(targetKalori) || 2000;
  const maxVal = Math.max(...days.map((d) => d.kkal), target, 2000);
  const yLabels = [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(maxVal * ratio));

  return (
    <div className="mb-2">
      <h2 className="text-[13px] font-black mb-3 px-1 text-[#1E293B]">Ringkasan Mingguan</h2>
      <div className="bg-white rounded-xl p-6 shadow-xs border border-slate-100 flex gap-4 h-[180px]">
        {/* Sumbu Y */}
        <div className="flex flex-col justify-between text-[9px] text-slate-400 font-bold h-full pb-6 text-right w-7">
          {yLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        {/* Area Batang */}
        <div className="flex-1 flex items-end justify-between relative h-full pb-6 border-b-2 border-slate-100">
          {/* Garis horizontal */}
          <div className="absolute inset-0 flex flex-col justify-between pb-6 z-0 pointer-events-none">
            {[...Array(5)].map((_, i) => <div key={i} className="w-full border-t border-slate-100" />)}
          </div>
          {/* Batang harian */}
          {days.map(({ day, kkal, isToday }) => {
            const pct = kkal > 0 ? Math.max(Math.round((kkal / maxVal) * 100), 4) : 0;
            return (
              <div
                key={day}
                title={`${day}: ${Math.round(kkal).toLocaleString('id-ID')} kkal`}
                className="w-[10%] max-w-[16px] flex flex-col items-center justify-end h-full z-10 relative group"
              >
                <div
                  className={`w-full rounded-t-sm transition-all ${
                    isToday
                      ? 'bg-[#10B981]'
                      : 'bg-emerald-100/80 group-hover:bg-[#10B981]'
                  }`}
                  style={{ height: `${pct}%` }}
                />
                <span className={`absolute -bottom-5 text-[9px] font-bold ${isToday ? 'text-[#10B981]' : 'text-slate-400'}`}>
                  {day}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeeklyOverviewCard;
