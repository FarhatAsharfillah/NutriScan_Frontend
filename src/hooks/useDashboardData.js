import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchDailyLogs, saveFoodLog } from '../services/logService';
import { fetchFoodList } from '../services/foodService';
import { normalizeFood, getActiveHealthConditions } from '../utils/nutrition';
import {
  buildGuestDailyData,
  extractDailySummary,
  getCurrentWeekDates,
  readGuestLogsByDate,
  saveGuestLogToStorage,
  buildRecommendedMeals,
  computeHealthAndWeeklyStats,
  groupLogsIntoMeals,
} from '../utils/dashboardStats';

export const useDashboardData = () => {
  const { user, isGuest } = useAuth();
  const [dailyData, setDailyData] = useState(null);
  const [logsByDate, setLogsByDate] = useState({});
  const [foodCatalog, setFoodCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [addingMealId, setAddingMealId] = useState(null);
  const [addMealError, setAddMealError] = useState('');

  const loadDashboardLogs = useCallback(async () => {
    const weekEntries = getCurrentWeekDates(new Date());
    if (isGuest) {
      setDailyData(buildGuestDailyData());
      setLogsByDate(readGuestLogsByDate());
      setLoading(false);
      return;
    }

    try {
      const activeDates = weekEntries.filter((e) => !e.isFuture);
      const todayEntry = activeDates.find((e) => e.isToday);
      const results = await Promise.all(
        activeDates.map(async (entry) => {
          const data = await fetchDailyLogs(entry.dateKey);
          return { dateKey: entry.dateKey, data };
        })
      );

      const map = {};
      results.forEach(({ dateKey, data }) => {
        map[dateKey] = Array.isArray(data?.logs) ? data.logs : [];
      });
      const todayResult = results.find((r) => r.dateKey === todayEntry?.dateKey);
      setLogsByDate(map);
      setDailyData(todayResult?.data || null);
    } catch (err) {
      console.error('Error fetching daily logs:', err);
    } finally {
      setLoading(false);
    }
  }, [isGuest]);

  useEffect(() => {
    loadDashboardLogs();
  }, [loadDashboardLogs]);

  useEffect(() => {
    const loadFoods = async () => {
      setLoadingFoods(true);
      try {
        const list = await fetchFoodList();
        setFoodCatalog(Array.isArray(list) ? list.map(normalizeFood) : []);
      } catch (err) {
        console.error('Error fetching food catalog:', err);
      } finally {
        setLoadingFoods(false);
      }
    };
    loadFoods();
  }, []);

  const targetKalori = Number(user?.target_kalori) || 2000;
  const summary = extractDailySummary(dailyData, targetKalori);

  const todayMealCount = useMemo(
    () => groupLogsIntoMeals(summary.logs).length,
    [summary.logs]
  );

  const { weeklyChart, avgKalori, streak } = useMemo(
    () => computeHealthAndWeeklyStats(getCurrentWeekDates(new Date()), logsByDate),
    [logsByDate]
  );

  const healthConditions = useMemo(
    () => getActiveHealthConditions(user, isGuest),
    [user, isGuest]
  );

  const recommendedMeals = useMemo(
    () => buildRecommendedMeals(foodCatalog, summary.remainingKalori, summary.logs, healthConditions),
    [foodCatalog, summary.remainingKalori, summary.logs, healthConditions]
  );

  const addRecommendedMeal = useCallback(async (food) => {
    if (!food?.id || addingMealId) return;
    setAddMealError('');
    setAddingMealId(food.id);
    try {
      if (isGuest) {
        saveGuestLogToStorage(null, food, 100);
      } else {
        await saveFoodLog({
          makananId: food.id,
          ukuranPorsi: 100,
          snapshotBlob: null,
        });
      }
      await loadDashboardLogs();
    } catch (err) {
      setAddMealError(err.response?.data?.message || 'Gagal menambahkan menu. Coba lagi.');
    } finally {
      setAddingMealId(null);
    }
  }, [addingMealId, isGuest, loadDashboardLogs]);

  return {
    user,
    isGuest,
    loading,
    targetKalori,
    ...summary,
    weeklyChart,
    healthStats: {
      streak,
      avgKalori,
      todayMealCount,
    },
    recommendedMeals,
    healthConditions,
    loadingFoods,
    addingMealId,
    addMealError,
    addRecommendedMeal,
  };
};