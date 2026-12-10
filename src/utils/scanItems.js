import { normalizeFood, MAX_GRAM_PER_CARD } from './nutrition';

const MAX_DETECTED_CARDS = 20;
const MAX_WEIGHT_PER_ITEM = 2000;
let itemIdCounter = 0;

const createItemId = (prefix, idx = 0) => `${prefix}-${idx}-${++itemIdCounter}-${Date.now()}`;

const splitTags = (val) => {
  if (Array.isArray(val)) return val.map((t) => String(t).trim()).filter(Boolean);
  if (typeof val === 'string') return val.split(',').map((t) => t.trim()).filter(Boolean);
  return [];
};

const normalizeWarningTags = (val) => [...new Set(splitTags(val))].join(', ');

export const buildDetectedItems = (detections) => {
  const arr = (Array.isArray(detections) ? detections : [detections])
    .filter(Boolean)
    .slice(0, MAX_DETECTED_CARDS);

  return arr.map((d, idx) => {
    const food = normalizeFood({
      id          : d.makanan_id ?? d.id,
      nama_makanan: d.nama_makanan ?? d.nama ?? d.name,
      kalori      : d.kalori      ?? d.kalori_per_100g,
      protein     : d.protein     ?? d.protein_per_100g,
      karbohidrat : d.karbohidrat ?? d.karbohidrat_per_100g,
      lemak       : d.lemak       ?? d.lemak_per_100g,
      warning_tags: normalizeWarningTags(d.warning_tags),
    });
    const bbox = d.bbox ?? null;
    const estimasiBerat = Math.round(Number(d.estimasi_berat_g));

    return {
      id       : createItemId('detected', idx),
      makanan  : food,
      beratGram: Number.isFinite(estimasiBerat) && estimasiBerat > 0 ? estimasiBerat : 100,
      bboxes   : bbox ? [bbox] : [],
    };
  });
};

export const buildFallbackItems = (foods) => {
  if (!foods?.length) return [];
  return [{
    id       : createItemId('fallback', 0),
    makanan  : foods[0],
    beratGram: 100,
    bboxes   : [],
  }];
};

export const updateItemWeight = (items, idx, newBerat) => {
  const maxGram = Math.min(MAX_WEIGHT_PER_ITEM, MAX_GRAM_PER_CARD);
  return items.map((it, i) => {
    if (i !== idx) return it;
    const gram = typeof newBerat === 'number'
      ? Math.max(1, Math.min(maxGram, Math.round(newBerat)))
      : newBerat;
    return {
      ...it,
      beratGram: gram,
    };
  });
};

export const changeItemFood = (items, idx, newFoodRaw) => {
  const newFood = normalizeFood(newFoodRaw);
  return items.map((it, i) => (i === idx ? { ...it, makanan: newFood } : it));
};

export const changeBboxFood = (items, itemIdx, _bboxIdx, newFoodRaw) => {
  const newFood = normalizeFood(newFoodRaw);
  return items.map((it, i) => (i === itemIdx ? { ...it, makanan: newFood } : it));
};

export const addManualFood = (items, food) => [
  ...items,
  {
    id       : createItemId('manual', items.length),
    makanan  : normalizeFood(food),
    beratGram: 100,
    bboxes   : [],
  },
];
