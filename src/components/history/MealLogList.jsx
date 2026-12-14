import React, { useState, useMemo } from 'react';
import { Utensils, Trash2, ChevronDown } from 'lucide-react';
import { toLocalDateKey, formatTime24, groupLogsIntoMeals } from '../../utils/dashboardStats';
import { getLogMacroDetails, getLogMacroItems } from '../../utils/nutrition';

const getLogItemId = (meal, idx, prefix = 'log') =>
  meal.id !== undefined && meal.id !== null
    ? String(meal.id)
    : `${prefix}-${meal.created_at || ''}-${meal.nama_makanan || ''}-${idx}`;

const renderMealCard = (meal, itemId, isExpanded, onToggleExpand, onDeleteLog) => {
  const timeText = meal.waktu ? String(meal.waktu).replace('.', ':') : formatTime24(meal.created_at);
  const portionText = meal.ukuran_porsi
    ? `${Math.round(Number(meal.ukuran_porsi))}g`
    : '1 porsi';
  const macros = getLogMacroDetails(meal);
  const macroItems = getLogMacroItems(meal);

  const handleDeleteMealClick = (e) => {
    e.stopPropagation();
    if (!onDeleteLog) return;
    const foodName = meal.nama_makanan || 'catatan ini';
    const confirmMsg = meal.isGroup
      ? `Hapus sesi makan "${foodName}" (${meal.itemCount} komponen) dari riwayat?`
      : `Hapus catatan "${foodName}" dari riwayat?`;
    if (window.confirm(confirmMsg)) {
      onDeleteLog(meal);
    }
  };

  const handleDeleteSubItemClick = (e, subItem) => {
    e.stopPropagation();
    if (!onDeleteLog) return;
    const subName = subItem.nama_makanan || 'komponen ini';
    if (window.confirm(`Hapus komponen "${subName}" saja dari sesi makan ini?`)) {
      onDeleteLog(subItem);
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
            <p className="text-[15px] font-bold text-[#1E293B] mb-0.5 truncate">{meal.nama_makanan || 'Makanan'}</p>
            <p className="text-[11px] text-slate-400 font-semibold">
              {timeText}
              {meal.isGroup ? ` • ${meal.itemCount} komponen` : ''}
              {' • '}
              {portionText}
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
            className={`text-slate-400 transition-transform duration-200 shrink-0 ${isExpanded ? 'rotate-180 text-[#10B981]' : ''
              }`}
          />
          {onDeleteLog && (
            <button
              type="button"
              onClick={handleDeleteMealClick}
              aria-label={`Hapus ${meal.nama_makanan || 'catatan'}`}
              title={meal.isGroup ? 'Hapus sesi makan ini' : 'Hapus catatan'}
              className="w-9 h-9 rounded-lg bg-red-50/80 border border-red-100 text-red-400 hover:text-red-600 hover:bg-red-100 active:scale-90 transition flex items-center justify-center"
            >
              <Trash2 size={15} />
            </button>
          )}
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
            <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3.5">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Rincian Komponen ({meal.items.length})
              </p>
              <div className="divide-y divide-slate-200/70">
                {meal.items.map((sub, subIdx) => (
                  <div
                    key={sub.id ?? `${itemId}-sub-${subIdx}`}
                    className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-700 truncate">
                        {sub.nama_makanan || 'Makanan'}
                      </p>
                      <p className="text-[11px] text-slate-400 font-semibold">
                        {sub.ukuran_porsi ? `${Math.round(Number(sub.ukuran_porsi))}g` : '1 porsi'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-extrabold text-emerald-600">
                        {Math.round(Number(sub.total_kalori ?? sub.kalori) || 0)} kkal
                      </span>
                      {onDeleteLog && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSubItemClick(e, sub)}
                          aria-label={`Hapus ${sub.nama_makanan || 'komponen'}`}
                          title="Hapus komponen ini saja"
                          className="w-7 h-7 rounded-md bg-white border border-red-100 text-red-400 hover:text-red-600 hover:bg-red-50 transition flex items-center justify-center"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const groupMealsByDate = (meals, fallbackLabel) => {
  const groups = [];
  const indexMap = new Map();

  meals.forEach((meal) => {
    const dateObj = new Date(meal.created_at || Date.now());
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
    indexMap.get(dateKey).items.push(meal);
  });

  return groups;
};

const MealLogList = ({ loading, logs, todayLabel, activeTab = 'Hari Ini', onDeleteLog = null }) => {
  const [expandedItemId, setExpandedItemId] = useState(null);
  const mealSessions = useMemo(() => groupLogsIntoMeals(logs), [logs]);
  const shouldGroupByDate = activeTab === 'Minggu Ini' || activeTab === 'Bulan Ini';
  const groupedMeals = useMemo(
    () => (shouldGroupByDate ? groupMealsByDate(mealSessions, todayLabel) : []),
    [shouldGroupByDate, mealSessions, todayLabel]
  );

  const handleToggleExpand = (itemId) => {
    setExpandedItemId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <>
      {/* 4. Date header */}
      <div className="flex items-center justify-between mt-2 px-1">
        <h2 className="text-[16px] font-black text-[#1E293B] capitalize">{todayLabel}</h2>
        <span className="text-xs font-bold text-slate-400">{mealSessions.length} sesi makan</span>
      </div>

      {/* 5. Meal log cards */}
      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">
            Memuat data riwayat...
          </div>
        ) : mealSessions.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center text-slate-500 text-sm shadow-xs border border-slate-100">
            Belum ada makanan yang dicatat.
          </div>
        ) : shouldGroupByDate ? (
          <div className="flex flex-col gap-5">
            {groupedMeals.map((group) => (
              <div key={group.dateKey} className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-extrabold text-slate-500 capitalize">
                    {group.dateLabel}
                  </h3>
                  <span className="text-[11px] font-bold text-slate-400">
                    {group.items.length} kali makan
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {group.items.map((meal, idx) => {
                    const itemId = getLogItemId(meal, idx, group.dateKey);
                    return renderMealCard(meal, itemId, expandedItemId === itemId, handleToggleExpand, onDeleteLog);
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          mealSessions.map((meal, idx) => {
            const itemId = getLogItemId(meal, idx, 'daily');
            return renderMealCard(meal, itemId, expandedItemId === itemId, handleToggleExpand, onDeleteLog);
          })
        )}
      </div>
    </>
  );
};

export default MealLogList;