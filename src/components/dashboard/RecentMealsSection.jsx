import React, { useState, useMemo } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { formatTime24, groupLogsIntoMeals } from '../../utils/dashboardStats';
import { getLogMacroDetails, getLogMacroItems } from '../../utils/nutrition';

const RecentMealsSection = ({ loading, logs }) => {
  const [expandedItemId, setExpandedItemId] = useState(null);
  const mealSessions = useMemo(() => groupLogsIntoMeals(logs), [logs]);

  const toggleExpand = (itemId) => {
    setExpandedItemId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <div>
      <h2 className="text-[13px] font-black mb-3 px-1 text-[#1E293B]">Konsumsi Terbaru</h2>
      {loading ? (
        <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">Memuat...</div>
      ) : mealSessions.length === 0 ? (
        <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">Belum ada makanan yang dicatat hari ini.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {mealSessions.slice(0, 3).map((meal, idx) => {
            const itemId = meal.id !== undefined && meal.id !== null
              ? String(meal.id)
              : `recent-${meal.created_at || ''}-${meal.nama_makanan || ''}-${idx}`;
            const isExpanded = expandedItemId === itemId;
            const macros = getLogMacroDetails(meal);
            const macroItems = getLogMacroItems(meal);

            return (
              <div
                key={itemId}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                onClick={() => toggleExpand(itemId)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
                    e.preventDefault();
                    toggleExpand(itemId);
                  }
                }}
                className="bg-white p-4 px-5 rounded-xl shadow-xs border border-slate-100 transition hover:shadow-sm cursor-pointer select-none"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#1E293B] truncate">{meal.nama_makanan || 'Makanan'}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-semibold">
                      <Clock size={12} strokeWidth={2.5} />
                      <span>
                        {formatTime24(meal.created_at)}
                        {meal.isGroup ? ` • ${meal.itemCount} komponen` : ''}
                        {meal.ukuran_porsi ? ` • ${Math.round(Number(meal.ukuran_porsi))}g` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="bg-emerald-50 border border-emerald-100 text-[#10B981] px-4 py-2 rounded-lg flex flex-col items-center justify-center">
                      <span className="text-[15px] font-black leading-none">{Math.round(macros.calories)}</span>
                      <span className="text-[9px] font-bold leading-none mt-1">kkal</span>
                    </div>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 transition-transform duration-200 shrink-0 ${isExpanded ? 'rotate-180 text-[#10B981]' : ''
                        }`}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 mt-3 pt-3 space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
                      {macroItems.map((item) => (
                        <div
                          key={item.label}
                          className="bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-3 flex flex-col items-center justify-center text-center"
                        >
                          <span className="h-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
                            <span className={`w-2 h-2 rounded-full ${item.dot} shrink-0`} />
                            {item.label}
                          </span>
                          <span className="mt-1.5 text-sm font-bold text-slate-900 leading-none">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {meal.isGroup && Array.isArray(meal.items) && meal.items.length > 1 && (
                      <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                          Rincian Komponen ({meal.items.length})
                        </p>
                        <div className="divide-y divide-slate-200/70">
                          {meal.items.map((sub, subIdx) => (
                            <div
                              key={sub.id ?? `${itemId}-sub-${subIdx}`}
                              className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="font-semibold text-slate-700 truncate">
                                {sub.nama_makanan || 'Makanan'}
                                {sub.ukuran_porsi ? ` (${Math.round(Number(sub.ukuran_porsi))}g)` : ''}
                              </span>
                              <span className="font-bold text-emerald-600 shrink-0">
                                {Math.round(Number(sub.total_kalori ?? sub.kalori) || 0)} kkal
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentMealsSection;