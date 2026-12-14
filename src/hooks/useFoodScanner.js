import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PHASE, SCAN_STATUS_STEPS } from '../constants/scanConfig';
import {
  normalizeFood,
  calcTotalGram,
  calcNutrition,
  calculateTotalNutrition,
  parseHealthConditions,
  getActiveHealthConditions,
} from '../utils/nutrition';
import {
  readGuestScanQuota,
  incrementGuestScanQuota,
} from '../utils/dashboardStats';
import {
  buildDetectedItems,
  updateItemWeight,
  changeItemFood,
  changeBboxFood,
  addManualFood,
} from '../utils/scanItems';
import { fetchFoodList, scanFoodImage } from '../services/foodService';
import { saveFoodLog } from '../services/logService';
import { fetchProfile } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useCameraStream } from './useCameraStream';

const GUIDE_SHAPE_STORAGE_KEY = 'nutriscan_guide_shape';
const VALID_GUIDE_SHAPES = new Set(['circle', 'square', 'none']);
const MAX_SCAN_IMAGE_DIMENSION = 800;
const SCAN_IMAGE_QUALITY = 0.82;

const dataUrlToBlob = (dataUrl) => {
  try {
    const [header, base64] = String(dataUrl || '').split(',');
    if (!base64) return null;
    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
};

const resizeImageInput = (
  source,
  maxDim = MAX_SCAN_IMAGE_DIMENSION,
  quality = SCAN_IMAGE_QUALITY
) =>
  new Promise((resolve, reject) => {
    const isBlob = source instanceof Blob;
    const objectUrl = isBlob ? URL.createObjectURL(source) : null;
    const img = new Image();

    img.onload = () => {
      try {
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;
        if (!origW || !origH) {
          throw new Error('Dimensi gambar tidak valid');
        }

        const scale = Math.min(1, maxDim / Math.max(origW, origH));
        const targetW = Math.max(1, Math.round(origW * scale));
        const targetH = Math.max(1, Math.round(origH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const resizedDataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob(
          (resizedBlob) => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            if (resizedBlob) {
              resolve({ dataUrl: resizedDataUrl, blob: resizedBlob });
            } else {
              const fallbackBlob = dataUrlToBlob(resizedDataUrl);
              resolve({
                dataUrl: resizedDataUrl,
                blob: fallbackBlob || (isBlob ? source : null),
              });
            }
          },
          'image/jpeg',
          quality
        );
      } catch (err) {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca gambar'));
    };

    img.src = objectUrl || String(source || '');
  });

export const useFoodScanner = () => {
  const { user, setUser, isGuest } = useAuth();
  const navigate    = useNavigate();

  const [guideShape, setGuideShape] = useState(() => {
    try {
      const saved = localStorage.getItem(GUIDE_SHAPE_STORAGE_KEY);
      return VALID_GUIDE_SHAPES.has(saved) ? saved : 'circle';
    } catch {
      return 'circle';
    }
  });

  const handleGuideShapeChange = useCallback((shape) => {
    if (!VALID_GUIDE_SHAPES.has(shape)) return;
    setGuideShape(shape);
    try {
      localStorage.setItem(GUIDE_SHAPE_STORAGE_KEY, shape);
    } catch {
      // abaikan jika storage tidak tersedia
    }
  }, []);

  const [healthConditions, setHealthConditions] = useState(() =>
    getActiveHealthConditions(user, isGuest)
  );
  const [guestQuota, setGuestQuota] = useState(() => readGuestScanQuota());
  const isGuestQuotaReached = isGuest && guestQuota.isLimitReached;

  const fileInputRef = useRef(null);
  const imgRef       = useRef(null);

  const [phase,          setPhase]          = useState(PHASE.REQUESTING);
  const [snapshot,       setSnapshot]       = useState(null);
  const [snapshotBlob,   setSnapshotBlob]   = useState(null);
  const [showGuestModal, setShowGuestModal] = useState(false);

  const [foodList,      setFoodList]      = useState([]);
  const [loadingFood,   setLoadingFood]   = useState(false);
  const [saving,        setSaving]        = useState(false);
  const [saveSuccess,   setSaveSuccess]   = useState(false);
  const [saveError,     setSaveError]     = useState('');
  const [detectedItems, setDetectedItems] = useState([]);
  const [addMenuOpen,   setAddMenuOpen]   = useState(false);
  const [statusIdx,     setStatusIdx]     = useState(0);

  const {
    videoRef,
    canvasRef,
    camError,
    startCamera,
    stopStream,
    captureSnapshot,
  } = useCameraStream(setPhase, setSnapshotBlob);

  useEffect(() => {
    if (phase !== PHASE.ANALYZING) { setStatusIdx(0); return; }
    const id = setInterval(() => {
      setStatusIdx((i) => (i + 1) % SCAN_STATUS_STEPS.length);
    }, 700);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    const load = async () => {
      setLoadingFood(true);
      try {
        const data = await fetchFoodList();
        setFoodList(Array.isArray(data) ? data.map(normalizeFood) : []);
      } catch (e) {
        console.error('Gagal memuat makanan:', e);
      } finally {
        setLoadingFood(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (user && !isGuest && user.kondisi_medis !== undefined) {
      const parsed = parseHealthConditions(user.kondisi_medis);
      setHealthConditions(parsed);
      localStorage.setItem('nutriscan_health_conditions', JSON.stringify(parsed));
    } else if (isGuest) {
      setHealthConditions(getActiveHealthConditions(null, true));
    }
  }, [user, isGuest]);

  useEffect(() => {
    if (isGuest) {
      setGuestQuota(readGuestScanQuota());
    }
  }, [isGuest]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (isGuest || !token) return;
    let cancelled = false;
    const syncConditions = async () => {
      try {
        const res = await fetchProfile();
        const freshUser = res?.data?.user;
        if (!freshUser || cancelled) return;
        localStorage.setItem('user', JSON.stringify(freshUser));
        if (setUser) setUser(freshUser);
      } catch {
        // fallback ke data lokal yang ada
      }
    };
    syncConditions();
    return () => { cancelled = true; };
  }, [isGuest, setUser]);

  const runAnalysis = useCallback(async (blob) => {
    setPhase(PHASE.ANALYZING);
    setSaveError('');
    try {
      const detections = await scanFoodImage(blob);
      const items = buildDetectedItems(detections);
      if (items.length > 0) {
        setDetectedItems(items);
      } else {
        setDetectedItems([]);
        setSaveError('Tidak ada makanan yang terdeteksi. Silakan tambah menu manual atau foto ulang.');
      }
    } catch (err) {
      console.error('Gagal memindai makanan:', err);
      setDetectedItems([]);
      setSaveError(
        err.response?.data?.message ||
        'Gagal terhubung ke server AI. Silakan coba pindai ulang.'
      );
    } finally {
      if (isGuest) {
        setGuestQuota(incrementGuestScanQuota());
      }
    }
    setPhase(PHASE.RESULT);
  }, [isGuest]);

  const handleCaptureAnalyze = useCallback(async () => {
    if (phase !== PHASE.LIVE || isGuestQuotaReached) return;
    const rawDataUrl = captureSnapshot();
    if (!rawDataUrl) return;
    stopStream();
    setSaveError('');
    setSaveSuccess(false);

    let finalDataUrl = rawDataUrl;
    let finalBlob = dataUrlToBlob(rawDataUrl);
    try {
      const resized = await resizeImageInput(rawDataUrl);
      if (resized?.dataUrl && resized?.blob) {
        finalDataUrl = resized.dataUrl;
        finalBlob = resized.blob;
      }
    } catch (err) {
      console.warn('Resize kamera gagal, pakai ukuran asli:', err);
    }

    setSnapshot(finalDataUrl);
    if (finalBlob) setSnapshotBlob(finalBlob);
    await runAnalysis(finalBlob);
  }, [phase, isGuestQuotaReached, captureSnapshot, stopStream, runAnalysis, setSnapshotBlob]);

  const handleFileChange = async (e) => {
    if (isGuestQuotaReached) {
      e.target.value = '';
      return;
    }
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    stopStream();
    setSaveError('');
    setSaveSuccess(false);

    try {
      const resized = await resizeImageInput(file);
      setSnapshot(resized.dataUrl);
      setSnapshotBlob(resized.blob);
      await runAnalysis(resized.blob);
    } catch (err) {
      console.warn('Resize galeri gagal, fallback ke FileReader:', err);
      const reader = new FileReader();
      reader.onload = () => {
        setSnapshot(reader.result);
        setSnapshotBlob(file);
        runAnalysis(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReset = useCallback(() => {
    setSnapshot(null);
    setSnapshotBlob(null);
    setSaveError('');
    setSaveSuccess(false);
    setSaving(false);
    setDetectedItems([]);
    setAddMenuOpen(false);
    setPhase(PHASE.REQUESTING);
    startCamera();
  }, [startCamera]);

  const handleBeratChange = (idx, newBerat) => {
    setDetectedItems((prev) => updateItemWeight(prev, idx, newBerat));
  };

  const handleFoodChange = (idx, newFoodRaw) => {
    setDetectedItems((prev) => changeItemFood(prev, idx, newFoodRaw));
  };

  const handleBboxFoodChange = (itemIdx, bboxIdx, newFoodRaw) => {
    setDetectedItems((prev) => changeBboxFood(prev, itemIdx, bboxIdx, newFoodRaw));
  };

  const handleRemoveItem = (idx) => {
    setDetectedItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddManual = (food) => {
    setDetectedItems((prev) => addManualFood(prev, food));
    setAddMenuOpen(false);
  };

  const totalNutrition = useMemo(
    () => calculateTotalNutrition(detectedItems),
    [detectedItems]
  );

  const persistGuestLog = (item, totalGram, idx = 0, savedAt = new Date().toISOString()) => {
    let guestLogs = [];
    try {
      const parsed = JSON.parse(sessionStorage.getItem('guest_logs') || '[]');
      guestLogs = Array.isArray(parsed) ? parsed : [];
    } catch {
      guestLogs = [];
    }

    const nutrition = calcNutrition(item.makanan, totalGram);
    guestLogs.push({
      id               : `guest-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      makanan_id       : item.makanan.id,
      nama_makanan     : item.makanan.nama_makanan || 'Makanan',
      ukuran_porsi     : totalGram,
      total_kalori     : nutrition.kalori,
      total_protein    : nutrition.protein,
      total_karbohidrat: nutrition.karbohidrat,
      total_lemak      : nutrition.lemak,
      created_at       : savedAt,
    });
    sessionStorage.setItem('guest_logs', JSON.stringify(guestLogs));
  };

  const handleSave = async () => {
    const validItems = detectedItems.filter((item) => item.makanan?.id);
    if (validItems.length === 0) {
      setSaveError('Tidak ada item yang akan disimpan.');
      return;
    }
    setSaveError('');
    setSaving(true);

    try {
      if (isGuest) {
        const savedAt = new Date().toISOString();
        validItems.forEach((item, i) => {
          const totalGram = calcTotalGram(item.beratGram);
          persistGuestLog(item, totalGram, i, savedAt);
        });
      } else {
        await Promise.all(
          validItems.map((item) => {
            const totalGram = calcTotalGram(item.beratGram);
            return saveFoodLog({
              makananId   : item.makanan.id,
              ukuranPorsi : totalGram,
              snapshotBlob: snapshotBlob && !item.id?.startsWith('manual') ? snapshotBlob : null,
            });
          })
        );
      }

      setSaveSuccess(true);
      if (isGuest) {
        setShowGuestModal(true);
      } else {
        setTimeout(() => navigate('/'), 1400);
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Gagal menyimpan. Coba lagi.');
      setSaving(false);
    }
  };

  return {
    videoRef,
    canvasRef,
    fileInputRef,
    imgRef,
    phase,
    snapshot,
    camError,
    showGuestModal,
    foodList,
    healthConditions,
    isGuest,
    guestQuota,
    isGuestQuotaReached,
    guideShape,
    handleGuideShapeChange,
    loadingFood,
    saving,
    saveSuccess,
    saveError,
    detectedItems,
    addMenuOpen,
    setAddMenuOpen,
    statusIdx,
    stopStream,
    handleCaptureAnalyze,
    handleFileChange,
    handleReset,
    handleBeratChange,
    handleFoodChange,
    handleBboxFoodChange,
    handleRemoveItem,
    handleAddManual,
    totalNutrition,
    handleSave,
    navigate,
  };
};