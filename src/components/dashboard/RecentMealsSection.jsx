import React, { useState } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { formatTime24 } from '../../utils/dashboardStats';
import { getLogMacroDetails, getLogMacroItems } from '../../utils/nutrition';

const RecentMealsSection = ({ loading, logs }) => {
  const [expandedItemId, setExpandedItemId] = useState(null);

  const toggleExpand = (itemId) => {
    setExpandedItemId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <div>
      <h2 className="text-[13px] font-black mb-3 px-1 text-[#1E293B]">Konsumsi Terbaru</h2>
      {loading ? (
        <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">Memuat...</div>
      ) : logs.length === 0 ? (
        <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">Belum ada makanan yang dicatat hari ini.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {logs.slice(0, 3).map((log, idx) => {
            const itemId = log.id !== undefined && log.id !== null
              ? String(log.id)
              : `recent-${log.created_at || ''}-${log.nama_makanan || ''}-${idx}`;
            const isExpanded = expandedItemId === itemId;
            const macros = getLogMacroDetails(log);
            const macroItems = getLogMacroItems(log);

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
                    <p className="text-[14px] font-bold text-[#1E293B] truncate">{log.nama_makanan || 'Makanan'}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-semibold">
                      <Clock size={12} strokeWidth={2.5} />
                      <span>
                        {formatTime24(log.created_at)}
                        {log.ukuran_porsi ? ` • ${Math.round(Number(log.ukuran_porsi))}g` : ''}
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
                      className={`text-slate-400 transition-transform duration-200 shrink-0 ${
                        isExpanded ? 'rotate-180 text-[#10B981]' : ''
                      }`}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 mt-3 pt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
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
