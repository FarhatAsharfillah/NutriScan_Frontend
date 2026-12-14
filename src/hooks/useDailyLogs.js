import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Beef, Wheat, Droplets } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchDailyLogs, fetchLogsByRange, deleteFoodLog } from '../services/logService';
import {
  toLocalDateKey,
  getPeriodRange,
  readGuestLogsByDate,
  groupLogsIntoMeals,
} from '../utils/dashboardStats';

const MACRO_CATEGORY_COLORS = {
  protein    : { color: '#059669', bg: 'bg-[#059669]' },
  karbohidrat: { color: '#0284C7', bg: 'bg-[#0284C7]' },
  lemak      : { color: '#D97706', bg: 'bg-[#D97706]' },
  empty      : { color: '#94A3B8', bg: 'bg-slate-300' },
};

const getMacroCategoryColor = (type, hasData) =>
  (hasData ? MACRO_CATEGORY_COLORS[type] : MACRO_CATEGORY_COLORS.empty) || MACRO_CATEGORY_COLORS.empty;

export const isWithinCalorieTarget = (kalori, targetKalori = 2000) => {
  const kkal = Number(kalori) || 0;
  const target = Number(targetKalori) > 0 ? Number(targetKalori) : 2000;
  return kkal >= target * 0.8 && kkal <= target * 1.1;
};

const isRangeCovered = (ranges, from, to) =>
  ranges.some((r) => r.from <= from && r.to >= to);

const populateLogsForRange = (prev, from, to, logs) => {
  const next = { ...prev };
  const [fy, fm, fd] = from.split('-').map(Number);
  const cursor = new Date(fy, fm - 1, fd);
  while (true) {
    const key = toLocalDateKey(cursor);
    if (!key || key > to) break;
    next[key] = [];
    cursor.setDate(cursor.getDate() + 1);
  }
  (Array.isArray(logs) ? logs : []).forEach((item) => {
    const dayKey = toLocalDateKey(item.created_at || Date.now());
    if (!dayKey) return;
    if (!next[dayKey]) next[dayKey] = [];
    next[dayKey].push(item);
  });
  return next;
};

export const useDailyLogs = (activeTab = 'Minggu Ini', periodOffset = 0) => {
  const { isGuest, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [logsByDate, setLogsByDate] = useState({});
  const fetchedRangesRef = useRef([]);
  const sessionKeyRef = useRef('');

  const periodRange = useMemo(
    () => getPeriodRange(activeTab, periodOffset),
    [activeTab, periodOffset]
  );

  useEffect(() => {
    const currentSession = `${isGuest ? 'guest' : 'auth'}:${user?.id ?? ''}`;
    if (sessionKeyRef.current !== currentSession) {
      sessionKeyRef.current = currentSession;
      fetchedRangesRef.current = [];
      setLogsByDate({});
    }

    if (isGuest) {
      setLogsByDate(readGuestLogsByDate());
      setLoading(false);
      return;
    }

    const { fetchFrom, fetchTo } = periodRange;
    if (!fetchFrom || !fetchTo || isRangeCovered(fetchedRangesRef.current, fetchFrom, fetchTo)) {
      return;
    }

    let cancelled = false;
    const loadRange = async () => {
      setLoading(true);
      try {
        const data = await fetchLogsByRange(fetchFrom, fetchTo);
        if (cancelled) return;
        const rows = Array.isArray(data?.logs) ? data.logs : [];
        fetchedRangesRef.current = [...fetchedRangesRef.current, { from: fetchFrom, to: fetchTo }];
        setLogsByDate((prev) => populateLogsForRange(prev, fetchFrom, fetchTo, rows));
      } catch (err) {
        console.error('Error fetching logs by range', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadRange();
    return () => { cancelled = true; };
  }, [isGuest, user?.id, periodRange.fetchFrom, periodRange.fetchTo]);

  const deleteGuestLog = useCallback((targetLog) => {
    if (!isGuest || !targetLog) return;
    const targets = Array.isArray(targetLog)
      ? targetLog
      : Array.isArray(targetLog?.items)
        ? targetLog.items
        : [targetLog];
    if (targets.length === 0) return;

    try {
      const existingObjs = JSON.parse(sessionStorage.getItem('guest_logs') || '[]');
      const nextObjs = Array.isArray(existingObjs)
        ? existingObjs.filter(
            (item) =>
              !targets.some(
                (t) =>
                  t &&
                  t.id !== undefined &&
                  item.id === t.id &&
                  item.created_at === t.created_at
              )
          )
        : [];
      sessionStorage.setItem('guest_logs', JSON.stringify(nextObjs));
    } catch (err) {
      console.error('Gagal menghapus catatan tamu:', err);
    }
    setLogsByDate(readGuestLogsByDate());
  }, [isGuest]);

  const deleteAuthenticatedLog = useCallback(async (targetLog) => {
    if (isGuest || !targetLog) return;
    const targets = (
      Array.isArray(targetLog)
        ? targetLog
        : Array.isArray(targetLog?.items)
          ? targetLog.items
          : [targetLog]
    ).filter((t) => t?.id !== undefined && t?.id !== null);

    if (targets.length === 0) return;

    try {
      await Promise.all(targets.map((t) => deleteFoodLog(t.id)));
      fetchedRangesRef.current = [];
      const deletedIds = new Set(targets.map((t) => t.id));
      const affectedDates = [
        ...new Set(targets.map((t) => toLocalDateKey(t.created_at || Date.now())).filter(Boolean)),
      ];

      setLogsByDate((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          next[key] = (next[key] || []).filter((item) => !deletedIds.has(item.id));
        });
        return next;
      });

      if (affectedDates.length > 0) {
        try {
          const refreshedList = await Promise.all(
            affectedDates.map(async (dateKey) => ({
              dateKey,
              data: await fetchDailyLogs(dateKey),
            }))
          );
          setLogsByDate((prev) => {
            const next = { ...prev };
            refreshedList.forEach(({ dateKey, data }) => {
              next[dateKey] = Array.isArray(data?.logs) ? data.logs : [];
            });
            return next;
          });
        } catch {
          // state lokal sudah diperbarui setelah delete sukses
        }
      }
    } catch (err) {
      console.error('Gagal menghapus catatan konsumsi:', err);
    }
  }, [isGuest]);

  return useMemo(() => {
    const { activeKeys, chartDates } = periodRange;

    const logs = activeKeys
      .flatMap((k) => logsByDate[k] || [])
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

    const weeklyChart = chartDates.map((entry) => {
      const dayLogs = logsByDate[entry.dateKey] || [];
      const kkal = dayLogs.reduce(
        (sum, item) => sum + (Number(item.total_kalori ?? item.kalori) || 0),
        0
      );
      return { ...entry, kkal: parseFloat(kkal.toFixed(2)) };
    });

    let totalKalori = 0;
    let totalProtein = 0;
    let totalKarbohidrat = 0;
    let totalLemak = 0;
    const activeDayTotals = {};

    logs.forEach((item) => {
      const kkal = Number(item.total_kalori ?? item.kalori) || 0;
      const prot = Number(item.total_protein ?? item.protein) || 0;
      const karb = Number(item.total_karbohidrat ?? item.karbohidrat) || 0;
      const lemk = Number(item.total_lemak ?? item.lemak) || 0;

      totalKalori += kkal;
      totalProtein += prot;
      totalKarbohidrat += karb;
      totalLemak += lemk;

      const dayKey = toLocalDateKey(item.created_at || Date.now());
      if (dayKey) {
        activeDayTotals[dayKey] = (activeDayTotals[dayKey] || 0) + kkal;
      }
    });

    const dailyKaloriValues = Object.values(activeDayTotals).filter((val) => val > 0);
    const mealCount = groupLogsIntoMeals(logs).length;
    const activeDays = Object.keys(activeDayTotals).length;
    const avgDailyKalori = activeDays > 0 ? Math.round(totalKalori / activeDays) : 0;

    const calProtein = totalProtein * 4;
    const calKarbo = totalKarbohidrat * 4;
    const calLemak = totalLemak * 9;
    const totalMacroCal = calProtein + calKarbo + calLemak;
    const hasMacroData = totalMacroCal > 0;

    const toPct = (macroCal) => (hasMacroData ? Math.round((macroCal / totalMacroCal) * 100) : 0);
    const formatG = (val) => parseFloat(val.toFixed(1));

    const pctProtein = toPct(calProtein);
    const pctKarbo = toPct(calKarbo);
    const pctLemak = toPct(calLemak);

    const macroDistribution = [
      { label: 'Protein',     pct: pctProtein, g: formatG(totalProtein),     ...getMacroCategoryColor('protein', hasMacroData),     icon: Beef },
      { label: 'Karbohidrat', pct: pctKarbo,   g: formatG(totalKarbohidrat), ...getMacroCategoryColor('karbohidrat', hasMacroData), icon: Wheat },
      { label: 'Lemak',       pct: pctLemak,   g: formatG(totalLemak),       ...getMacroCategoryColor('lemak', hasMacroData),       icon: Droplets },
    ];

    return {
      loading,
      logs,
      weeklyChart,
      periodInfo: periodRange,
      deleteLog: isGuest ? deleteGuestLog : deleteAuthenticatedLog,
      summaryStats: {
        totalKalori: Math.round(totalKalori),
        avgDailyKalori,
        mealCount,
        activeDays,
        dailyKaloriValues,
        macroDistribution,
      },
    };
  }, [loading, logsByDate, periodRange, isGuest, deleteGuestLog, deleteAuthenticatedLog]);
};