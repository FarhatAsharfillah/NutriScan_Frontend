import React, { useState } from 'react';
import { Utensils, Trash2, ChevronDown } from 'lucide-react';
import { toLocalDateKey, formatTime24 } from '../../utils/dashboardStats';
import { getLogMacroDetails, getLogMacroItems } from '../../utils/nutrition';

const getLogItemId = (log, idx, prefix = 'log') =>
  log.id !== undefined && log.id !== null
    ? String(log.id)
    : `${prefix}-${log.created_at || ''}-${log.nama_makanan || ''}-${idx}`;

const renderLogCard = (log, itemId, isExpanded, onToggleExpand, onDeleteLog) => {
  const timeText = log.waktu ? String(log.waktu).replace('.', ':') : formatTime24(log.created_at);
  const portionText = log.ukuran_porsi
    ? `${Math.round(Number(log.ukuran_porsi))}g`
    : '1 porsi';
  const macros = getLogMacroDetails(log);
  const macroItems = getLogMacroItems(log);

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (!onDeleteLog) return;
    const foodName = log.nama_makanan || 'catatan ini';
    if (window.confirm(`Hapus catatan "${foodName}" dari riwayat?`)) {
      onDeleteLog(log);
    }
  };

  return (
    <div
      key={itemId}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      onClick={() => onToggleExpand(itemId)}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
          e.preventDefault();
          onToggleExpand(itemId);
        }
      }}
      className="bg-white p-5 rounded-xl shadow-xs border border-slate-100 transition hover:shadow-sm cursor-pointer select-none"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-11 h-11 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-[#10B981] shrink-0">
            <Utensils size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-[#1E293B] mb-0.5 truncate">{log.nama_makanan || 'Makanan'}</p>
            <p className="text-[11px] text-slate-400 font-semibold">
              {timeText} • {portionText}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-emerald-50 border border-emerald-100 text-[#10B981] px-4 py-2 rounded-lg flex flex-col items-center justify-center min-w-[70px]">
            <p className="text-[17px] font-black leading-none">{Math.round(macros.calories)}</p>
            <p className="text-[9px] font-bold leading-none mt-1">kkal</p>
          </div>
          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform duration-200 shrink-0 ${
              isExpanded ? 'rotate-180 text-[#10B981]' : ''
            }`}
          />
          {onDeleteLog && (
            <button
              type="button"
              onClick={handleDeleteClick}
              aria-label={`Hapus ${log.nama_makanan || 'catatan'}`}
              title="Hapus catatan"
              className="w-9 h-9 rounded-lg bg-red-50/80 border border-red-100 text-red-400 hover:text-red-600 hover:bg-red-100 active:scale-90 transition flex items-center justify-center"
            >
              <Trash2 size={15} />
            </button>
          )}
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
};

const groupLogsByDate = (logs, fallbackLabel) => {
  const groups = [];
  const indexMap = new Map();

  logs.forEach((log) => {
    const dateObj = new Date(log.created_at || Date.now());
    const dateKey = toLocalDateKey(dateObj) || 'unknown';
    if (!indexMap.has(dateKey)) {
      const dateLabel = Number.isNaN(dateObj.getTime())
        ? fallbackLabel
        : dateObj.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          });
      const group = { dateKey, dateLabel, items: [] };
      indexMap.set(dateKey, group);
      groups.push(group);
    }
    indexMap.get(dateKey).items.push(log);
  });

  return groups;
};

const MealLogList = ({ loading, logs, todayLabel, activeTab = 'Hari Ini', onDeleteLog = null }) => {
  const [expandedItemId, setExpandedItemId] = useState(null);
  const shouldGroupByDate = activeTab === 'Minggu Ini' || activeTab === 'Bulan Ini';
  const groupedLogs = shouldGroupByDate ? groupLogsByDate(logs, todayLabel) : [];

  const handleToggleExpand = (itemId) => {
    setExpandedItemId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <>
      {/* 4. Date header */}
      <div className="flex items-center justify-between mt-2 px-1">
        <h2 className="text-[16px] font-black text-[#1E293B] capitalize">{todayLabel}</h2>
        <span className="text-xs font-bold text-slate-400">{logs.length} catatan</span>
      </div>

      {/* 5. Meal log cards */}
      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">
            Memuat data riwayat...
          </div>
        ) : logs.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center text-slate-500 text-sm shadow-xs border border-slate-100">
            Belum ada makanan yang dicatat.
          </div>
        ) : shouldGroupByDate ? (
          <div className="flex flex-col gap-5">
            {groupedLogs.map((group) => (
              <div key={group.dateKey} className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-extrabold text-slate-500 capitalize">
                    {group.dateLabel}
                  </h3>
                  <span className="text-[11px] font-bold text-slate-400">
                    {group.items.length} item
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {group.items.map((log, idx) => {
                    const itemId = getLogItemId(log, idx, group.dateKey);
                    return renderLogCard(log, itemId, expandedItemId === itemId, handleToggleExpand, onDeleteLog);
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          logs.map((log, idx) => {
            const itemId = getLogItemId(log, idx, 'daily');
            return renderLogCard(log, itemId, expandedItemId === itemId, handleToggleExpand, onDeleteLog);
          })
        )}
      </div>
    </>
  );
};

export default MealLogList;
