import { normalizeFood, MAX_GRAM_PER_CARD } from './nutrition';

const MAX_DETECTED_CARDS = 20;
const MAX_WEIGHT_PER_ITEM = 2000;
const MAX_MERGED_WEIGHT_FALLBACK = 600;
let itemIdCounter = 0;

const createItemId = (prefix, idx = 0) => `${prefix}-${idx}-${++itemIdCounter}-${Date.now()}`;

const splitTags = (val) => {
  if (Array.isArray(val)) return val.map((t) => String(t).trim()).filter(Boolean);
  if (typeof val === 'string') return val.split(',').map((t) => t.trim()).filter(Boolean);
  return [];
};

const normalizeWarningTags = (val) => [...new Set(splitTags(val))].join(', ');

const normalizeBox = (box) => {
  if (!Array.isArray(box) || box.length < 4) return null;
  const nums = box.slice(0, 4).map(Number);
  if (nums.some((n) => !Number.isFinite(n))) return null;
  const [x1, y1, x2, y2] = nums;
  return [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
};

const boxArea = (box) => {
  const b = normalizeBox(box);
  if (!b) return 0;
  return Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
};

const isOverlappingBox = (boxA, boxB) => {
  const a = normalizeBox(boxA);
  const b = normalizeBox(boxB);
  if (!a || !b) return false;
  const areaA = boxArea(a);
  const areaB = boxArea(b);
  if (areaA <= 0 || areaB <= 0) return false;

  const ix1 = Math.max(a[0], b[0]);
  const iy1 = Math.max(a[1], b[1]);
  const ix2 = Math.min(a[2], b[2]);
  const iy2 = Math.min(a[3], b[3]);
  const inter = Math.max(0, ix2 - ix1) * Math.max(0, iy2 - iy1);
  if (inter <= 0) return false;

  const iou = inter / (areaA + areaB - inter);
  const containment = inter / Math.min(areaA, areaB);
  return iou >= 0.45 || containment >= 0.65;
};

const extractIncomingBoxes = (det) => {
  if (Array.isArray(det?.bboxes) && det.bboxes.length > 0) {
    return det.bboxes.map(normalizeBox).filter(Boolean);
  }
  const single = normalizeBox(det?.bbox);
  return single ? [single] : [];
};

export const buildDetectedItems = (detections) => {
  const arr = (Array.isArray(detections) ? detections : [detections])
    .filter(Boolean)
    .slice(0, MAX_DETECTED_CARDS);

  const grouped = new Map();

  arr.forEach((d) => {
    const food = normalizeFood({
      id          : d.makanan_id ?? d.id,
      nama_makanan: d.nama_makanan ?? d.nama ?? d.name,
      kalori      : d.kalori      ?? d.kalori_per_100g,
      protein     : d.protein     ?? d.protein_per_100g,
      karbohidrat : d.karbohidrat ?? d.karbohidrat_per_100g,
      lemak       : d.lemak       ?? d.lemak_per_100g,
      warning_tags: normalizeWarningTags(d.warning_tags),
    });

    const foodKey = food.id ?? String(food.nama_makanan || '').trim().toLowerCase();
    const incomingBoxes = extractIncomingBoxes(d);
    const estimasiBerat = Math.round(Number(d.estimasi_berat_g));
    const safeBerat = Number.isFinite(estimasiBerat) && estimasiBerat > 0 ? estimasiBerat : 100;
    const detectedCount = Math.max(
      1,
      Math.round(Number(d.jumlah_terdeteksi) || incomingBoxes.length || 1)
    );

    if (!grouped.has(foodKey)) {
      const uniqueBoxes = [];
      incomingBoxes.forEach((box) => {
        if (!uniqueBoxes.some((existingBox) => isOverlappingBox(existingBox, box))) {
          uniqueBoxes.push(box);
        }
      });

      grouped.set(foodKey, {
        makanan         : food,
        beratGram       : safeBerat,
        jumlahTerdeteksi: uniqueBoxes.length || detectedCount,
        bboxes          : uniqueBoxes,
      });
      return;
    }

    const existing = grouped.get(foodKey);
    const nonDuplicateBoxes = incomingBoxes.filter(
      (box) => !existing.bboxes.some((existingBox) => isOverlappingBox(existingBox, box))
    );

    if (nonDuplicateBoxes.length > 0 || incomingBoxes.length === 0) {
      existing.bboxes.push(...nonDuplicateBoxes);
      existing.jumlahTerdeteksi += nonDuplicateBoxes.length || detectedCount;
      const cap = Math.min(MAX_MERGED_WEIGHT_FALLBACK, MAX_GRAM_PER_CARD);
      existing.beratGram = Math.min(cap, existing.beratGram + safeBerat);
    } else if (safeBerat > existing.beratGram) {
      existing.beratGram = safeBerat;
    }
  });

  return Array.from(grouped.values()).map((entry, idx) => ({
    id              : createItemId('detected', idx),
    makanan         : entry.makanan,
    beratGram       : entry.beratGram,
    jumlahTerdeteksi: entry.jumlahTerdeteksi,
    bboxes          : entry.bboxes,
  }));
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

export const changeBboxFood = (items, itemIdx, bboxIdx, newFoodRaw) => {
  const newFood = normalizeFood(newFoodRaw);
  const targetItem = items[itemIdx];
  if (!targetItem) return items;
  if (targetItem.makanan?.id === newFood.id) return items;

  const currentBoxes = Array.isArray(targetItem.bboxes) ? targetItem.bboxes : [];

  // Jika item hanya punya 1 kotak (atau indeks tidak valid), ganti label seluruh item seperti biasa
  if (currentBoxes.length <= 1 || typeof bboxIdx !== 'number' || bboxIdx < 0 || bboxIdx >= currentBoxes.length) {
    return items.map((it, i) => (i === itemIdx ? { ...it, makanan: newFood } : it));
  }

  // Jika item punya banyak kotak (mis. 4 bakso), pisahkan hanya kotak yang diklik ke label baru
  const movedBox = currentBoxes[bboxIdx];
  const remainingBoxes = currentBoxes.filter((_, idx) => idx !== bboxIdx);
  const currentGram = Number(targetItem.beratGram) > 0 ? Number(targetItem.beratGram) : 100;
  const movedGram = Math.max(10, Math.round(currentGram / currentBoxes.length));
  const remainingGram = Math.max(10, currentGram - movedGram);
  const maxGram = Math.min(MAX_WEIGHT_PER_ITEM, MAX_GRAM_PER_CARD);

  const nextItems = items.map((it, i) =>
    i === itemIdx
      ? {
          ...it,
          beratGram       : remainingGram,
          jumlahTerdeteksi: remainingBoxes.length,
          bboxes          : remainingBoxes,
        }
      : it
  );

  // Jika makanan tujuan sudah ada di daftar kartu, gabungkan kotak & beratnya ke kartu tersebut
  const existingDestIdx = nextItems.findIndex(
    (it, i) => i !== itemIdx && it.makanan?.id === newFood.id
  );

  if (existingDestIdx !== -1) {
    return nextItems.map((it, i) => {
      if (i !== existingDestIdx) return it;
      const destBoxes = Array.isArray(it.bboxes) ? it.bboxes : [];
      const nextBoxes = movedBox ? [...destBoxes, movedBox] : destBoxes;
      const destGram = Number(it.beratGram) > 0 ? Number(it.beratGram) : 0;
      return {
        ...it,
        beratGram       : Math.min(maxGram, destGram + movedGram),
        jumlahTerdeteksi: nextBoxes.length || (it.jumlahTerdeteksi || 1) + 1,
        bboxes          : nextBoxes,
      };
    });
  }

  return [
    ...nextItems,
    {
      id              : createItemId('detected', nextItems.length),
      makanan         : newFood,
      beratGram       : movedGram,
      jumlahTerdeteksi: 1,
      bboxes          : movedBox ? [movedBox] : [],
    },
  ];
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