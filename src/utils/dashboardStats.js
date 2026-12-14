import { evaluateFoodWarnings, matchFoodAllergens } from './nutrition';

const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
export const GUEST_QUOTA_STORAGE_KEY = 'nutriscan_guest_quota';
export const GUEST_DAILY_SCAN_LIMIT = 5;

export const formatTime24 = (input) => {
  const d = new Date(input || Date.now());
  if (Number.isNaN(d.getTime())) return '00:00';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

export const toLocalDateKey = (input) => {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const getCurrentWeekDates = (now = new Date()) => {
  const todayIndex = (now.getDay() + 6) % 7; // Sen=0 .. Min=6
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayIndex);
  return WEEKDAY_LABELS.map((day, idx) => {
    const dateObj = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    return {
      day,
      dateKey: toLocalDateKey(dateObj),
      isToday: idx === todayIndex,
      isFuture: idx > todayIndex,
    };
  });
};

export const groupLogsIntoMeals = (logs = [], windowMs = 15000) => {
  if (!Array.isArray(logs) || logs.length === 0) return [];

  const round2 = (val) => parseFloat((Number(val) || 0).toFixed(2));
  const getTimeMs = (item) => {
    const ts = new Date(item?.created_at || 0).getTime();
    return Number.isFinite(ts) ? ts : null;
  };

  const sorted = [...logs].sort((a, b) => (getTimeMs(b) ?? 0) - (getTimeMs(a) ?? 0));

  const clusters = [];
  sorted.forEach((log) => {
    const ts = getTimeMs(log);
    const dateKey = toLocalDateKey(log?.created_at || Date.now());
    const lastCluster = clusters[clusters.length - 1];

    const canJoinLast =
      lastCluster &&
      ts !== null &&
      lastCluster.lastTs !== null &&
      dateKey === lastCluster.dateKey &&
      Math.abs(lastCluster.lastTs - ts) <= windowMs;

    if (canJoinLast) {
      lastCluster.items.push(log);
      lastCluster.lastTs = ts;
    } else {
      clusters.push({
        dateKey,
        lastTs: ts,
        items: [log],
      });
    }
  });

  return clusters.map((cluster, idx) => {
    const rawItems = cluster.items;
    if (rawItems.length === 1) {
      const single = rawItems[0];
      return {
        ...single,
        isGroup: false,
        itemCount: 1,
        items: [single],
      };
    }

    // Urutkan komponen dari kalori terbesar agar hidangan utama muncul di depan
    const orderedItems = [...rawItems].sort(
      (a, b) =>
        (Number(b.total_kalori ?? b.kalori) || 0) -
        (Number(a.total_kalori ?? a.kalori) || 0)
    );

    const uniqueNames = [];
    orderedItems.forEach((item) => {
      const name = String(item.nama_makanan || 'Makanan').trim();
      if (name && !uniqueNames.includes(name)) {
        uniqueNames.push(name);
      }
    });

    let displayName = uniqueNames[0] || 'Makanan';
    if (uniqueNames.length === 2) {
      displayName = `${uniqueNames[0]} & ${uniqueNames[1]}`;
    } else if (uniqueNames.length > 2) {
      displayName = `${uniqueNames[0]}, ${uniqueNames[1]} +${uniqueNames.length - 2} lainnya`;
    } else if (orderedItems.length > 1) {
      displayName = `${displayName} (${orderedItems.length} item)`;
    }

    const totalKalori = round2(
      orderedItems.reduce((sum, it) => sum + (Number(it.total_kalori ?? it.kalori) || 0), 0)
    );
    const totalProtein = round2(
      orderedItems.reduce((sum, it) => sum + (Number(it.total_protein ?? it.protein) || 0), 0)
    );
    const totalKarbo = round2(
      orderedItems.reduce((sum, it) => sum + (Number(it.total_karbohidrat ?? it.karbohidrat) || 0), 0)
    );
    const totalLemak = round2(
      orderedItems.reduce((sum, it) => sum + (Number(it.total_lemak ?? it.lemak) || 0), 0)
    );
    const totalPorsi = Math.round(
      orderedItems.reduce((sum, it) => sum + (Number(it.ukuran_porsi) || 0), 0)
    );

    const newestItem = rawItems[0];
    const groupId = `meal-${orderedItems
      .map((it, i) => it.id ?? i)
      .join('_')}-${newestItem?.created_at || idx}`;

    return {
      id: groupId,
      isGroup: true,
      itemCount: orderedItems.length,
      items: orderedItems,
      nama_makanan: displayName,
      ukuran_porsi: totalPorsi,
      total_kalori: totalKalori,
      total_protein: totalProtein,
      total_karbohidrat: totalKarbo,
      total_lemak: totalLemak,
      created_at: newestItem?.created_at,
      waktu: newestItem?.waktu,
    };
  });
};

export const readGuestScanQuota = (now = new Date()) => {
  const todayKey = toLocalDateKey(now);
  try {
    const raw = JSON.parse(localStorage.getItem(GUEST_QUOTA_STORAGE_KEY) || 'null');
    const count = raw?.date === todayKey
      ? Math.max(0, Math.floor(Number(raw.count) || 0))
      : 0;
    return {
      date: todayKey,
      count,
      limit: GUEST_DAILY_SCAN_LIMIT,
      remaining: Math.max(0, GUEST_DAILY_SCAN_LIMIT - count),
      isLimitReached: count >= GUEST_DAILY_SCAN_LIMIT,
    };
  } catch {
    return {
      date: todayKey,
      count: 0,
      limit: GUEST_DAILY_SCAN_LIMIT,
      remaining: GUEST_DAILY_SCAN_LIMIT,
      isLimitReached: false,
    };
  }
};

export const incrementGuestScanQuota = (now = new Date()) => {
  const current = readGuestScanQuota(now);
  const nextCount = current.count + 1;
  const payload = { date: current.date, count: nextCount };
  try {
    localStorage.setItem(GUEST_QUOTA_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // abaikan jika storage penuh/tidak tersedia
  }
  return {
    ...payload,
    limit: GUEST_DAILY_SCAN_LIMIT,
    remaining: Math.max(0, GUEST_DAILY_SCAN_LIMIT - nextCount),
    isLimitReached: nextCount >= GUEST_DAILY_SCAN_LIMIT,
  };
};

export const readGuestLogsByDate = () => {
  try {
    const raw = JSON.parse(sessionStorage.getItem('guest_logs') || '[]');
    if (!Array.isArray(raw)) return {};
    return raw.reduce((acc, item) => {
      const key = toLocalDateKey(item.created_at || Date.now());
      if (!key) return acc;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  } catch {
    return {};
  }
};

export const saveGuestLogToStorage = (logId, food, gram = 100) => {
  let guestLogs = [];
  try {
    const parsed = JSON.parse(sessionStorage.getItem('guest_logs') || '[]');
    guestLogs = Array.isArray(parsed) ? parsed : [];
  } catch {
    guestLogs = [];
  }

  const rasio = gram / 100;
  const roundMacro = (val) => parseFloat(((Number(val) || 0) * rasio).toFixed(2));
  guestLogs.push({
    id               : logId ?? `guest-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    makanan_id       : food.id,
    nama_makanan     : food.nama_makanan || 'Makanan',
    ukuran_porsi     : gram,
    total_kalori     : roundMacro(food.kalori ?? food.kalori_per_100g),
    total_protein    : roundMacro(food.protein ?? food.protein_per_100g),
    total_karbohidrat: roundMacro(food.karbohidrat ?? food.karbohidrat_per_100g),
    total_lemak      : roundMacro(food.lemak ?? food.lemak_per_100g),
    created_at       : new Date().toISOString(),
  });
  sessionStorage.setItem('guest_logs', JSON.stringify(guestLogs));
};

const getFoodCategoryBadge = (food) => {
  if (food.kalori <= 160) {
    return { badge: 'Rendah Kalori', badgeClass: 'bg-emerald-50 text-[#10B981] border border-emerald-100' };
  }
  if (food.protein >= 15) {
    return { badge: 'Tinggi Protein', badgeClass: 'bg-orange-50 text-[#FF6B35] border border-orange-100' };
  }
  if (food.karbohidrat >= 20) {
    return { badge: 'Sumber Karbo', badgeClass: 'bg-amber-50 text-[#F59E0B] border border-amber-100' };
  }
  return { badge: 'Menu Seimbang', badgeClass: 'bg-teal-50 text-teal-600 border border-teal-100' };
};

export const buildRecommendedMeals = (
  foods = [],
  remainingKalori = 2000,
  todayLogs = [],
  healthConditions = []
) => {
  const validFoods = foods.filter((f) => {
    if (!f?.id || !(Number(f.kalori) > 0)) return false;
    if (healthConditions.length === 0) return true;
    const allergenMatches = matchFoodAllergens(f, healthConditions);
    if (allergenMatches.length > 0) return false;
    const conditionWarnings = evaluateFoodWarnings(f, f, healthConditions);
    return conditionWarnings.length === 0;
  });
  if (validFoods.length === 0) return [];

  const loggedIds = new Set(todayLogs.map((l) => Number(l.makanan_id)).filter(Boolean));
  const withinBudget = validFoods
    .filter((f) => f.kalori <= remainingKalori)
    .sort((a, b) => {
      const aLogged = loggedIds.has(a.id) ? 1 : 0;
      const bLogged = loggedIds.has(b.id) ? 1 : 0;
      if (aLogged !== bLogged) return aLogged - bLogged;
      if (b.protein !== a.protein) return b.protein - a.protein;
      return a.kalori - b.kalori;
    });

  const overBudget = validFoods
    .filter((f) => f.kalori > remainingKalori)
    .sort((a, b) => a.kalori - b.kalori);

  return [...withinBudget, ...overBudget].slice(0, 3).map((food) => {
    const { badge, badgeClass } = getFoodCategoryBadge(food);
    return {
      ...food,
      subtitle: `${Math.round(food.kalori)} kkal • ${Math.round(food.protein)}g protein`,
      tag: '1 porsi (100g)',
      badge,
      badgeClass,
    };
  });
};

export const computeHealthAndWeeklyStats = (weekEntries = [], logsByDate = {}) => {
  const weeklyChart = weekEntries.map((entry) => {
    const dayLogs = logsByDate[entry.dateKey] || [];
    const kkal = dayLogs.reduce(
      (sum, item) => sum + (Number(item.total_kalori ?? item.kalori) || 0),
      0
    );
    return { ...entry, count: dayLogs.length, kkal: parseFloat(kkal.toFixed(2)) };
  });

  const daysWithLogs = weeklyChart.filter((d) => d.count > 0);
  const avgKalori = daysWithLogs.length > 0
    ? Math.round(daysWithLogs.reduce((sum, d) => sum + d.kkal, 0) / daysWithLogs.length)
    : 0;

  const todayIdx = weeklyChart.findIndex((d) => d.isToday);
  let streak = 0;
  if (todayIdx >= 0) {
    let cursor = weeklyChart[todayIdx].count > 0 ? todayIdx : todayIdx - 1;
    while (cursor >= 0 && weeklyChart[cursor].count > 0) {
      streak += 1;
      cursor -= 1;
    }
  }

  return { weeklyChart, avgKalori, streak };
};

export const buildGuestDailyData = () => {
  let parsedLogs = [];
  try {
    const raw = JSON.parse(sessionStorage.getItem('guest_logs') || '[]');
    parsedLogs = Array.isArray(raw) ? raw : [];
  } catch {
    parsedLogs = [];
  }

  const totalKalori = parsedLogs.reduce((acc, curr) => acc + (Number(curr.total_kalori) || 0), 0);
  const totalProtein = parsedLogs.reduce((acc, curr) => acc + (Number(curr.total_protein) || 0), 0);
  const totalKarbo = parsedLogs.reduce((acc, curr) => acc + (Number(curr.total_karbohidrat) || 0), 0);
  const totalLemak = parsedLogs.reduce((acc, curr) => acc + (Number(curr.total_lemak) || 0), 0);

  return {
    total_kalori: totalKalori,
    total_protein: totalProtein,
    total_karbohidrat: totalKarbo,
    total_lemak: totalLemak,
    logs: parsedLogs,
  };
};

export const extractDailySummary = (dailyData, targetKalori) => {
  const totalKalori = Number(dailyData?.summary?.total_kalori ?? dailyData?.total_kalori ?? 0);
  const totalKarbo = Number(dailyData?.summary?.total_karbohidrat ?? dailyData?.total_karbohidrat ?? 0);
  const totalProtein = Number(dailyData?.summary?.total_protein ?? dailyData?.total_protein ?? 0);
  const totalLemak = Number(dailyData?.summary?.total_lemak ?? dailyData?.total_lemak ?? 0);
  const logs = dailyData?.logs || [];

  const pctKalori = Math.min(Math.round((totalKalori / targetKalori) * 100), 100) || 0;
  const remainingKalori = Math.max(0, targetKalori - totalKalori);

  return {
    totalKalori,
    totalKarbo,
    totalProtein,
    totalLemak,
    logs,
    pctKalori,
    remainingKalori,
  };
};

const buildWeekEntries = (monday, todayKey) =>
  WEEKDAY_LABELS.map((day, idx) => {
    const dateObj = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const dateKey = toLocalDateKey(dateObj);
    return {
      day,
      axisLabel: day,
      tooltipLabel: dateObj.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      dateKey,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    };
  });

const formatWeekRangeLabel = (monday, sunday) => {
  const sameYear = monday.getFullYear() === sunday.getFullYear();
  const sameMonth = sameYear && monday.getMonth() === sunday.getMonth();
  const endText = sunday.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
  if (sameMonth) {
    return `${monday.getDate()}–${sunday.getDate()} ${endText}`;
  }
  const startMonth = monday.toLocaleDateString('id-ID', {
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
  return `${monday.getDate()} ${startMonth}–${sunday.getDate()} ${endText}`;
};

export const getPeriodRange = (activeTab = 'Minggu Ini', offset = 0, now = new Date()) => {
  const safeOffset = Math.min(0, Number.isFinite(Number(offset)) ? Math.trunc(Number(offset)) : 0);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(today);
  const isCurrentPeriod = safeOffset === 0;

  if (activeTab === 'Hari Ini') {
    const targetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + safeOffset);
    const dateKey = toLocalDateKey(targetDate);
    const targetIdx = (targetDate.getDay() + 6) % 7;
    const monday = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() - targetIdx);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const chartDates = buildWeekEntries(monday, todayKey);
    const weekLabel = formatWeekRangeLabel(monday, sunday);
    const label = targetDate.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      ...(targetDate.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
    });
    const fetchTo = chartDates[6].dateKey > todayKey ? todayKey : chartDates[6].dateKey;

    return {
      activeTab,
      offset: safeOffset,
      isCurrentPeriod,
      isMonthly: false,
      from: dateKey,
      to: dateKey,
      fetchFrom: chartDates[0].dateKey,
      fetchTo,
      activeKeys: [dateKey],
      chartDates,
      label,
      minConsistencyDays: 1,
      shortResetLabel: 'Hari ini',
      summaryTitle: safeOffset === 0 ? 'Hari Ini' : label,
      analyticsSubtitle: `${label} • Grafik minggu ${weekLabel}`,
      consistencyScopeLabel: safeOffset === 0 ? 'hari ini' : label,
    };
  }

  if (activeTab === 'Bulan Ini') {
    const firstDay = new Date(today.getFullYear(), today.getMonth() + safeOffset, 1);
    const lastDay = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const from = toLocalDateKey(firstDay);
    const lastDayKey = toLocalDateKey(lastDay);
    const to = lastDayKey > todayKey ? todayKey : lastDayKey;

    const chartDates = [];
    const activeKeys = [];
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateObj = new Date(firstDay.getFullYear(), firstDay.getMonth(), d);
      const dateKey = toLocalDateKey(dateObj);
      const showTick = d === 1 || d === daysInMonth || (d % 5 === 0 && daysInMonth - d >= 3);
      chartDates.push({
        day: String(d),
        axisLabel: showTick ? String(d) : '',
        tooltipLabel: dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        dateKey,
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey,
      });
      if (dateKey <= to) {
        activeKeys.push(dateKey);
      }
    }

    const rawMonthLabel = firstDay.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const label = rawMonthLabel.charAt(0).toUpperCase() + rawMonthLabel.slice(1);

    return {
      activeTab,
      offset: safeOffset,
      isCurrentPeriod,
      isMonthly: true,
      from,
      to,
      fetchFrom: from,
      fetchTo: to,
      activeKeys,
      chartDates,
      label,
      minConsistencyDays: 7,
      shortResetLabel: 'Bulan ini',
      summaryTitle: label,
      analyticsSubtitle: `Bulan ${label}`,
      consistencyScopeLabel: safeOffset === 0 ? 'bulan ini' : `bulan ${label}`,
    };
  }

  const todayIdx = (today.getDay() + 6) % 7;
  const currentMonday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - todayIdx);
  const monday = new Date(
    currentMonday.getFullYear(),
    currentMonday.getMonth(),
    currentMonday.getDate() + safeOffset * 7
  );
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const chartDates = buildWeekEntries(monday, todayKey);
  const from = chartDates[0].dateKey;
  const sundayKey = chartDates[6].dateKey;
  const to = sundayKey > todayKey ? todayKey : sundayKey;
  const label = formatWeekRangeLabel(monday, sunday);

  return {
    activeTab: 'Minggu Ini',
    offset: safeOffset,
    isCurrentPeriod,
    isMonthly: false,
    from,
    to,
    fetchFrom: from,
    fetchTo: to,
    activeKeys: chartDates.map((d) => d.dateKey),
    chartDates,
    label,
    minConsistencyDays: 3,
    shortResetLabel: 'Minggu ini',
    summaryTitle: safeOffset === 0 ? 'Minggu Ini' : label,
    analyticsSubtitle: safeOffset === 0 ? `Minggu berjalan (${label})` : `Minggu ${label} (Sen–Min)`,
    consistencyScopeLabel: safeOffset === 0 ? 'minggu ini' : `minggu ${label}`,
  };
};