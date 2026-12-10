import React from 'react';
import { Flame, Award, Utensils, Calendar, Beef, Wheat, Droplets } from 'lucide-react';
import { isWithinCalorieTarget } from '../../hooks/useDailyLogs';

const DEFAULT_MACROS = [
  { label: 'Protein',     pct: 0, g: 0, color: '#94A3B8', bg: 'bg-slate-300', icon: Beef },
  { label: 'Karbohidrat', pct: 0, g: 0, color: '#94A3B8', bg: 'bg-slate-300', icon: Wheat },
  { label: 'Lemak',       pct: 0, g: 0, color: '#94A3B8', bg: 'bg-slate-300', icon: Droplets },
];

const getCalorieGapPhrase = (avgKalori, target) => {
  if (avgKalori < target * 0.8) return 'Asupan pada hari tercatat masih di bawah target harian';
  if (avgKalori > target * 1.1) return 'Asupan pada hari tercatat melebihi target harian';
  return '';
};

const getBannerState = ({
  isDailyTab,
  mealCount,
  safeTotalKalori,
  avgRecordedKalori,
  target,
  daysWithLogs,
  daysWithinTarget,
  minDays,
  consistencyScopeLabel,
}) => {
  const neutralStyle = {
    cardClass: 'bg-slate-50 border border-slate-200/80',
    iconClass: 'bg-white border border-slate-200/80 text-slate-600',
    titleClass: 'text-[#1E293B]',
    bodyClass: 'text-slate-500',
  };

  if (isDailyTab) {
    if (mealCount === 0) {
      return {
        ...neutralStyle,
        title: 'Catatan Kalori Harian',
        body: `Belum ada makanan tercatat pada ${consistencyScopeLabel} (target ${target.toLocaleString('id-ID')} kkal).`,
      };
    }
    const diff = safeTotalKalori - target;
    const diffText = diff > 0
      ? `lebih ${diff.toLocaleString('id-ID')} kkal dari target`
      : diff === 0
        ? 'tepat sesuai target'
        : `kurang ${Math.abs(diff).toLocaleString('id-ID')} kkal dari target`;
    return {
      ...neutralStyle,
      title: 'Kalori Harian vs Target',
      body: `Tercatat ${safeTotalKalori.toLocaleString('id-ID')} kkal dari target ${target.toLocaleString('id-ID')} kkal (${diffText}).`,
    };
  }

  if (daysWithLogs === 0) {
    return {
      ...neutralStyle,
      title: 'Belum Ada Catatan',
      body: `Belum ada makanan tercatat pada ${consistencyScopeLabel}.`,
    };
  }

  const gapPhrase = getCalorieGapPhrase(avgRecordedKalori, target);
  const avgSummary = `rata-rata ${avgRecordedKalori.toLocaleString('id-ID')} dari ${target.toLocaleString('id-ID')} kkal`;

  if (daysWithLogs < minDays) {
    return {
      ...neutralStyle,
      title: 'Catat lebih banyak hari untuk melihat konsistensi',
      body: gapPhrase
        ? `Baru ${daysWithLogs} dari minimal ${minDays} hari tercatat pada ${consistencyScopeLabel}. ${gapPhrase} (${avgSummary}).`
        : `Baru ${daysWithLogs} dari minimal ${minDays} hari tercatat pada ${consistencyScopeLabel} (${avgSummary}).`,
    };
  }

  if (daysWithinTarget === 0) {
    return {
      ...neutralStyle,
      cardClass: 'bg-slate-100 border border-slate-200/80',
      title: 'Belum ada hari di zona target (80%–110%)',
      body: gapPhrase
        ? `${gapPhrase} pada ${consistencyScopeLabel} (${avgSummary}).`
        : `Dari ${daysWithLogs} hari tercatat pada ${consistencyScopeLabel}, belum ada hari yang berada di rentang 80%–110% target (${target.toLocaleString('id-ID')} kkal).`,
    };
  }

  const consistencyRate = daysWithinTarget / daysWithLogs;
  if (consistencyRate >= 0.6) {
    return {
      cardClass: 'bg-gradient-to-r from-emerald-500 to-teal-400',
      iconClass: 'bg-white/20 text-white',
      titleClass: 'text-white',
      bodyClass: 'text-emerald-100',
      title: 'Konsistensi Bagus! 🎉',
      body: `Kamu memenuhi target kalori (80%–110%) pada ${daysWithinTarget} dari ${daysWithLogs} hari tercatat pada ${consistencyScopeLabel}.`,
    };
  }

  return {
    ...neutralStyle,
    cardClass: 'bg-slate-100 border border-slate-200/80',
    title: 'Target belum tercapai',
    body: `${daysWithinTarget} dari ${daysWithLogs} hari tercatat berada di zona target (80%–110%) pada ${consistencyScopeLabel} (${avgSummary}).`,
  };
};

const AnalyticsBody = ({ weeklyChart = [], summaryStats = {}, targetKalori = 2000, periodInfo = {} }) => {
  const {
    totalKalori = 0,
    avgDailyKalori = 0,
    mealCount = 0,
    activeDays = 0,
    dailyKaloriValues,
    macroDistribution = DEFAULT_MACROS,
  } = summaryStats;

  const {
    activeTab = 'Minggu Ini',
    isMonthly = false,
    consistencyScopeLabel = 'periode ini',
    minConsistencyDays,
  } = periodInfo;

  const target = Number(targetKalori) > 0 ? Number(targetKalori) : 2000;
  const safeTotalKalori = Math.round(Number(totalKalori) || 0);
  const chartValues = weeklyChart.map((d) => Number(d.kkal) || 0);
  const maxBar = Math.max(...chartValues, target, 2000);
  const chartHasData = chartValues.some((val) => val > 0);
  const hasTodayInChart = weeklyChart.some((d) => d.isToday);

  const consistencyList = Array.isArray(dailyKaloriValues)
    ? dailyKaloriValues
    : chartValues.filter((val) => val > 0);
  const daysWithLogs = consistencyList.length;
  const daysWithinTarget = consistencyList.filter((kkal) => isWithinCalorieTarget(kkal, target)).length;
  const avgRecordedKalori = daysWithLogs > 0
    ? Math.round(consistencyList.reduce((sum, val) => sum + (Number(val) || 0), 0) / daysWithLogs)
    : Math.round(Number(avgDailyKalori) || 0);
  const minDays = Math.max(
    3,
    Number.isFinite(Number(minConsistencyDays)) ? Number(minConsistencyDays) : (isMonthly ? 7 : 3)
  );

  const banner = getBannerState({
    isDailyTab: activeTab === 'Hari Ini',
    mealCount,
    safeTotalKalori,
    avgRecordedKalori,
    target,
    daysWithLogs,
    daysWithinTarget,
    minDays,
    consistencyScopeLabel,
  });

  return (
    <div className="flex flex-col gap-6">

      {/* SECTION 1 — Grafik Batang Kalori Mingguan */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] font-black text-[#1E293B]">Kalori Harian vs Target</h3>
          <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
            Target: {target.toLocaleString('id-ID')} kkal
          </span>
        </div>

        {/* Chart area */}
        <div className="w-full">
          <div className={`relative flex items-end ${isMonthly ? 'gap-[2px]' : 'gap-1.5'} h-[112px] w-full`}>
            {/* Garis referensi Target harian */}
            <div className="absolute inset-x-0 bottom-0 pointer-events-none z-10" style={{ height: 90 }}>
              <div
                className="absolute left-0 right-0 border-t-[1.5px] border-dashed border-slate-400/80"
                style={{ bottom: Math.min(Math.round((target / maxBar) * 90), 90) }}
              />
            </div>

            {!chartHasData && (
              <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-3">
                <span className="bg-slate-50/95 border border-slate-200/80 text-slate-500 text-[11px] font-bold px-3 py-1.5 rounded-full shadow-2xs text-center">
                  Belum ada catatan pada {consistencyScopeLabel}
                </span>
              </div>
            )}

            {weeklyChart.map(({ day, dateKey, tooltipLabel, kkal: rawKkal, isToday }) => {
              const kkal = Number(rawKkal) || 0;
              const barH = kkal > 0 ? Math.max(Math.round((kkal / maxBar) * 100), 6) : 0;
              const isOver = kkal > target;
              const valueLabel = kkal >= 1000
                ? `${(kkal / 1000).toFixed(1)}k`
                : Math.round(kkal);

              return (
                <div
                  key={dateKey || day}
                  className="flex-1 min-w-0 flex flex-col items-center gap-1 h-full justify-end"
                  title={`${tooltipLabel || day}: ${Math.round(kkal).toLocaleString('id-ID')} kkal`}
                >
                  {!isMonthly && kkal > 0 && (
                    <span className={`text-[9px] font-extrabold ${
                      isOver ? 'text-[#EF4444]' : 'text-[#059669]'
                    }`}>
                      {valueLabel}
                    </span>
                  )}
                  <div className={`w-full flex items-end ${isMonthly ? 'rounded-t-[3px]' : 'rounded-t-lg'} overflow-hidden`} style={{ height: 90 }}>
                    <div
                      className={`w-full ${isMonthly ? 'rounded-t-[3px]' : 'rounded-t-lg'} transition-all duration-700 ${
                        isToday ? 'bg-gradient-to-t from-[#059669] to-[#10B981]'
                        : isOver ? 'bg-gradient-to-t from-[#EA580C] to-[#FB923C]'
                        : 'bg-gradient-to-t from-[#10B981] to-emerald-400'
                      }`}
                      style={{ height: `${barH}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`flex items-center ${isMonthly ? 'gap-[2px]' : 'gap-1.5'} w-full mt-1.5`}>
            {weeklyChart.map(({ day, dateKey, axisLabel, isToday }) => {
              const tick = axisLabel ?? day;
              return (
                <span
                  key={dateKey || day}
                  className={`flex-1 min-w-0 text-center ${
                    isMonthly ? 'text-[9px] leading-none whitespace-nowrap overflow-visible' : 'text-[10px]'
                  } font-bold ${
                    isToday ? 'text-[#059669]' : 'text-slate-400'
                  }`}
                >
                  {tick}
                </span>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 mt-3">
          {[
            { color: 'bg-[#10B981]', label: 'Di bawah target' },
            { color: 'bg-[#EA580C]', label: 'Melebihi target' },
            ...(hasTodayInChart ? [{ color: 'bg-[#059669]', label: 'Hari ini' }] : []),
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={`w-3 h-3 rounded-sm ${color}`} />
              <span className="text-[10px] text-slate-500 font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2 — Macro Distribution */}
      <section>
        <div className="mb-4">
          <h3 className="text-[13px] font-black text-[#1E293B]">Distribusi Makronutrisi</h3>
          <p className="text-[11px] font-medium text-slate-400 mt-0.5">
            {mealCount > 0
              ? `Dihitung dari ${mealCount} makanan yang tercatat, bukan seluruh asupan harian.`
              : 'Belum ada makanan tercatat.'}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {macroDistribution.map(({ label, pct, g, color, bg, icon: Icon }) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Icon size={13} style={{ color }} strokeWidth={2.5} />
                  <span className="text-[12px] font-extrabold text-[#1E293B]">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-400">{g}g</span>
                  <span className="text-[12px] font-black" style={{ color }}>{pct}%</span>
                </div>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${bg} rounded-full`}
                  style={{ width: `${pct}%`, transition: 'width 0.8s ease' }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3 — Health Insight Cards */}
      <section>
        <h3 className="text-[13px] font-black text-[#1E293B] mb-4">Ringkasan Kesehatan</h3>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 flex flex-col items-center text-center">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-xs mb-2">
              <Flame size={16} className="text-[#FF6B35]" fill="#FF6B35" strokeWidth={0} />
            </div>
            <span className="text-[18px] font-black text-[#1E293B] leading-none">
              {avgDailyKalori.toLocaleString('id-ID')}
            </span>
            <span className="text-[9px] font-bold text-slate-500 leading-tight mt-1">Rata-rata<br />Kalori/Hari</span>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 flex flex-col items-center text-center">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-xs mb-2">
              <Utensils size={16} className="text-[#F59E0B]" strokeWidth={2.5} />
            </div>
            <span className="text-[18px] font-black text-[#1E293B] leading-none">{mealCount}</span>
            <span className="text-[9px] font-bold text-slate-500 leading-tight mt-1">Total<br />Makanan</span>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 flex flex-col items-center text-center">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-xs mb-2">
              <Calendar size={16} className="text-[#10B981]" strokeWidth={2.5} />
            </div>
            <span className="text-[18px] font-black text-[#10B981] leading-none">{activeDays}</span>
            <span className="text-[9px] font-bold text-slate-500 leading-tight mt-1">Hari<br />Aktif</span>
          </div>
        </div>

        <div className={`${banner.cardClass} rounded-lg px-5 py-4 flex items-center gap-4`}>
          <div className={`w-11 h-11 ${banner.iconClass} rounded-full flex items-center justify-center flex-shrink-0`}>
            <Award size={22} strokeWidth={2} />
          </div>
          <div>
            <p className={`${banner.titleClass} font-black text-[13px] leading-snug`}>
              {banner.title}
            </p>
            <p className={`${banner.bodyClass} text-[11px] font-semibold mt-1 leading-snug`}>
              {banner.body}
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default AnalyticsBody;
