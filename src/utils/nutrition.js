/* ══════════════════════════════════════════════════════════════
   HELPER: normalisasi objek makanan dari API
   DB menyimpan kolom dengan suffix _per_100g.
   getFoodsPublic mengalias ke kalori/protein/dst via AS,
   getAllFood (*) mengembalikan nama asli.
   normalizeFood() menyatukan keduanya ke shape tunggal.
═══════════════════════════════════════════════════════════════ */
export const normalizeFood = (f) => {
  if (!f) return null;
  return {
    id          : f.id,
    nama_makanan: f.nama_makanan ?? f.nama ?? f.name ?? '—',
    kalori      : Number(f.kalori      ?? f.kalori_per_100g      ?? 0),
    protein     : Number(f.protein     ?? f.protein_per_100g     ?? 0),
    karbohidrat : Number(f.karbohidrat ?? f.karbohidrat_per_100g ?? 0),
    lemak       : Number(f.lemak       ?? f.lemak_per_100g       ?? 0),
    warning_tags: f.warning_tags ?? '',
  };
};

export const MAX_GRAM_PER_CARD = 10000;

export const calcTotalGram = (beratGram = 100) => {
  const gram = Number(beratGram) > 0 ? Number(beratGram) : 100;
  const rawTotal = Math.round(gram);
  return Math.min(MAX_GRAM_PER_CARD, Math.max(1, rawTotal));
};

/* ══════════════════════════════════════════════════════════════
   HELPER: hitung nutrisi dari item makanan + berat (g)
   Meniru rumus backend: totalGram integer (1..10000),
   rasio = totalGram / 100, lalu dibulatkan 2 desimal per item
═══════════════════════════════════════════════════════════════ */
export const calcNutrition = (makanan, beratGram = 100) => {
  if (!makanan) return { kalori: 0, protein: 0, karbohidrat: 0, lemak: 0 };
  const rasio = calcTotalGram(beratGram) / 100;
  const round2 = (val) => parseFloat(((Number(val) || 0) * rasio).toFixed(2));
  return {
    kalori     : round2(makanan.kalori      ?? makanan.kalori_per_100g),
    protein    : round2(makanan.protein     ?? makanan.protein_per_100g),
    karbohidrat: round2(makanan.karbohidrat ?? makanan.karbohidrat_per_100g),
    lemak      : round2(makanan.lemak       ?? makanan.lemak_per_100g),
  };
};

export const calculateTotalNutrition = (detectedItems) => {
  const sum = detectedItems.reduce(
    (acc, item) => {
      const n = calcNutrition(item.makanan, item.beratGram ?? 100);
      return {
        kalori     : acc.kalori      + n.kalori,
        protein    : acc.protein     + n.protein,
        karbohidrat: acc.karbohidrat + n.karbohidrat,
        lemak      : acc.lemak       + n.lemak,
      };
    },
    { kalori: 0, protein: 0, karbohidrat: 0, lemak: 0 }
  );
  const round2 = (v) => parseFloat(v.toFixed(2));
  return {
    kalori     : round2(sum.kalori),
    protein    : round2(sum.protein),
    karbohidrat: round2(sum.karbohidrat),
    lemak      : round2(sum.lemak),
  };
};

export const getLogMacroDetails = (log = {}) => ({
  calories: Number(log.total_kalori ?? log.kalori ?? log.calories ?? 0) || 0,
  protein : Number(log.total_protein ?? log.protein ?? 0) || 0,
  carbs   : Number(log.total_karbohidrat ?? log.karbohidrat ?? log.carbs ?? log.carbohydrates ?? 0) || 0,
  fat     : Number(log.total_lemak ?? log.lemak ?? log.fat ?? 0) || 0,
});

export const formatMacroGram = (value) =>
  Number(value || 0).toFixed(1).replace(/\.0$/, '');

export const getLogMacroItems = (log = {}) => {
  const macros = getLogMacroDetails(log);
  return [
    { label: 'Kalori',      dot: 'bg-teal-500',    value: `${Math.round(macros.calories)} kkal` },
    { label: 'Protein',     dot: 'bg-emerald-600', value: `${formatMacroGram(macros.protein)}g` },
    { label: 'Karbohidrat', dot: 'bg-amber-500',   value: `${formatMacroGram(macros.carbs)}g` },
    { label: 'Lemak',       dot: 'bg-rose-500',    value: `${formatMacroGram(macros.fat)}g` },
  ];
};

export const parseHealthConditions = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((c) => String(c).trim()).filter(Boolean))];
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return [...new Set(parsed.map((c) => String(c).trim()).filter(Boolean))];
      }
    } catch {
      // fallback comma-separated string
    }
    return [...new Set(trimmed.split(',').map((c) => c.trim()).filter(Boolean))];
  }
  return [];
};

export const getActiveHealthConditions = (user, isGuest = false) => {
  if (!isGuest && user?.kondisi_medis !== undefined && user?.kondisi_medis !== null) {
    return parseHealthConditions(user.kondisi_medis);
  }
  try {
    const saved = localStorage.getItem('nutriscan_health_conditions');
    return saved ? parseHealthConditions(saved) : [];
  } catch {
    return [];
  }
};

const ALLERGEN_RULES = [
  {
    triggers: ['telur'],
    keywords: ['telur', 'omelet', 'martabak', 'gado-gado', 'gado', 'nasi goreng', 'mayones'],
  },
  {
    triggers: ['kacang'],
    keywords: ['kacang', 'gado-gado', 'gado', 'sate', 'pecel', 'ketoprak', 'siomay', 'batagor'],
  },
  {
    triggers: ['seafood', 'ikan', 'udang'],
    keywords: ['ikan', 'udang', 'cumi', 'kerang', 'kepiting', 'seafood', 'pempek', 'tongkol', 'salmon', 'tuna', 'lele', 'gurame'],
  },
  {
    triggers: ['susu', 'dairy', 'laktosa'],
    keywords: ['susu', 'dairy', 'keju', 'mentega', 'yogurt', 'krim', 'laktosa', 'eskrim', 'es krim'],
  },
  {
    triggers: ['ayam', 'daging'],
    keywords: ['ayam', 'sapi', 'daging', 'rendang', 'sate', 'bakso'],
  },
  {
    triggers: ['kedelai', 'tahu', 'tempe'],
    keywords: ['kedelai', 'tahu', 'tempe', 'kecap', 'oncom', 'edamame'],
  },
  {
    triggers: ['gluten', 'terigu'],
    keywords: ['gluten', 'terigu', 'mie', 'mi ', 'roti', 'pasta', 'tepung', 'bakwan', 'gorengan', 'kue'],
  },
  {
    triggers: ['asam urat'],
    keywords: ['jeroan', 'emping', 'melinjo', 'seafood', 'udang', 'kepiting', 'kacang', 'bayam', 'sarden'],
  },
  {
    triggers: ['hipertensi', 'rendah garam'],
    keywords: ['garam', 'asin', 'kecap', 'bakso', 'mie', 'kerupuk', 'sodium'],
  },
];

const GOAL_LABELS = new Set([
  'turun berat badan',
  'defisit kalori',
  'massa otot',
  'jaga pola makan',
]);

const NUTRIENT_ONLY_CONDITIONS = new Set([
  'diabetes',
  'kolesterol / rendah lemak',
]);

const normalizeSearchText = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const matchesKeyword = (rawText, normalizedText, keyword) => {
  const normalizedKw = normalizeSearchText(keyword);
  return rawText.includes(keyword) || (normalizedKw && normalizedText.includes(normalizedKw));
};

export const matchFoodAllergens = (makanan, healthConditions = []) => {
  if (!makanan || !Array.isArray(healthConditions) || healthConditions.length === 0) {
    return [];
  }

  const foodName = (makanan.nama_makanan || '').toLowerCase();
  const warningTags = (makanan.warning_tags || '').toLowerCase();
  const rawCombined = `${foodName} ${warningTags}`.trim();
  const normCombined = normalizeSearchText(rawCombined);
  const matchedAllergies = [];

  healthConditions.forEach((rawCondition) => {
    const condition = String(rawCondition || '').trim();
    if (!condition) return;
    const key = condition.toLowerCase();

    if (GOAL_LABELS.has(key) || NUTRIENT_ONLY_CONDITIONS.has(key)) return;

    const ruleKeywords = ALLERGEN_RULES
      .filter((rule) => rule.triggers.some((t) => key.includes(t)))
      .flatMap((rule) => rule.keywords);

    const tokens = key.split(/[\s,/()]+/).filter((t) => t.length >= 3);
    const allCandidates = [...new Set([key, ...tokens, ...ruleKeywords])];

    if (allCandidates.some((kw) => matchesKeyword(rawCombined, normCombined, kw))) {
      matchedAllergies.push(condition);
    }
  });

  return [...new Set(matchedAllergies)];
};

export const evaluateFoodWarnings = (makanan, nutrition, healthConditions = []) => {
  if (!makanan || !Array.isArray(healthConditions) || healthConditions.length === 0) {
    return [];
  }

  const warningTags = (makanan.warning_tags || '').toLowerCase();
  const karbo = Number(nutrition?.karbohidrat ?? 0);
  const lemak = Number(nutrition?.lemak ?? 0);
  const warnings = [];

  healthConditions.forEach((rawCondition) => {
    const condition = String(rawCondition || '').trim();
    if (!condition) return;
    const key = condition.toLowerCase();

    if (GOAL_LABELS.has(key)) return;

    if (key === 'diabetes') {
      if (karbo >= 20 || warningTags.includes('glikemik') || warningTags.includes('karbohidrat')) {
        warnings.push('Karbohidrat tinggi • Perhatikan untuk Diabetes');
      }
      return;
    }

    if (key === 'kolesterol / rendah lemak') {
      if (lemak >= 12 || warningTags.includes('kolesterol') || warningTags.includes('lemak')) {
        warnings.push('Lemak tinggi • Batasi untuk Kolesterol / Rendah Lemak');
      }
    }
  });

  matchFoodAllergens(makanan, healthConditions).forEach((allergyName) => {
    warnings.push(`Peringatan Alergi: Mengandung ${allergyName}`);
  });

  return [...new Set(warnings)];
};
