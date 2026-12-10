import { useState, useRef, useCallback, useEffect } from 'react';
import { PHASE } from '../constants/scanConfig';

export const useCameraStream = (setPhase, setSnapshotBlob) => {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [camError, setCamError] = useState('');

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    stopStream();
    setPhase(PHASE.REQUESTING);
    setCamError('');
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setCamError(
        'Akses kamera live memerlukan koneksi HTTPS. Jalankan mode HTTPS atau ketuk tombol Upload / Kamera di bawah.'
      );
      setPhase(PHASE.DENIED);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('Browser ini tidak mendukung akses kamera.');
      setPhase(PHASE.DENIED);
      return;
    }
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { exact: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPhase(PHASE.LIVE);
    } catch (err) {
      const msg =
        err.name === 'NotAllowedError'
          ? 'Izin kamera ditolak. Aktifkan di pengaturan browser.'
          : err.name === 'NotFoundError'
          ? 'Tidak ada kamera yang terdeteksi di perangkat ini.'
          : `Gagal mengakses kamera: ${err.message}`;
      setCamError(msg);
      setPhase(PHASE.DENIED);
    }
  }, [stopStream, setPhase]);

  useEffect(() => {
    startCamera();
    return () => stopStream();
  }, [startCamera, stopStream]);

  const captureSnapshot = useCallback(() => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 640;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    canvas.toBlob((blob) => setSnapshotBlob(blob), 'image/jpeg', 0.85);
    return dataUrl;
  }, [setSnapshotBlob]);

  return {
    videoRef,
    canvasRef,
    camError,
    startCamera,
    stopStream,
    captureSnapshot,
  };
};
