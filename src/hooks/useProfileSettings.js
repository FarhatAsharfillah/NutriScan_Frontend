import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchProfile, updateUserProfile, changeUserPassword } from '../services/authService';
import { deleteAllFoodLogs } from '../services/logService';
import { parseHealthConditions, getActiveHealthConditions } from '../utils/nutrition';

export const useProfileSettings = () => {
  const { user, setUser, isGuest, logout } = useAuth();
  const navigate = useNavigate();

  // ── 1. Profile Data States ────────────────────────────────────────────────
  const [name, setName] = useState(isGuest ? 'Tamu NutriScan' : (user?.nama || 'Pengguna'));
  const [targetKalori, setTargetKalori] = useState(user?.target_kalori || 2000);
  const [weight, setWeight] = useState(user?.berat_badan || 65);
  const [height, setHeight] = useState(user?.tinggi_badan || 170);
  const [age, setAge] = useState(user?.umur || 22);

  // Health Conditions State (Mode Tamu selalu kosong dan terkunci)
  const [healthConditions, setHealthConditions] = useState(() =>
    isGuest ? [] : getActiveHealthConditions(user, false)
  );

  // ── 2. Modal Visibility States ────────────────────────────────────────────
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);

  // ── 3. Temporary Form States inside Modals ────────────────────────────────
  const [formName, setFormName] = useState(name);
  const [formTargetKalori, setFormTargetKalori] = useState(targetKalori);
  const [formWeight, setFormWeight] = useState(weight);
  const [formHeight, setFormHeight] = useState(height);
  const [formAge, setFormAge] = useState(age);

  const [tempConditions, setTempConditions] = useState(healthConditions);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Synchronize state when user in context changes + hydrate fresh profile from DB
  useEffect(() => {
    if (user && !isGuest) {
      if (user.nama) setName(user.nama);
      if (user.target_kalori) setTargetKalori(user.target_kalori);
      if (user.berat_badan) setWeight(user.berat_badan);
      if (user.tinggi_badan) setHeight(user.tinggi_badan);
      if (user.umur) setAge(user.umur);
      if (user.kondisi_medis !== undefined) {
        const parsed = parseHealthConditions(user.kondisi_medis);
        setHealthConditions(parsed);
        localStorage.setItem('nutriscan_health_conditions', JSON.stringify(parsed));
      }
    } else if (isGuest) {
      setHealthConditions([]);
    }
  }, [user, isGuest]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (isGuest || !token) return;

    let cancelled = false;
    const loadFreshProfile = async () => {
      try {
        const res = await fetchProfile();
        const freshUser = res?.data?.user;
        if (!freshUser || cancelled) return;
        localStorage.setItem('user', JSON.stringify(freshUser));
        if (setUser) setUser(freshUser);
      } catch (err) {
        console.warn('Gagal memuat profil terbaru dari server:', err);
      }
    };
    loadFreshProfile();
    return () => { cancelled = true; };
  }, [isGuest, setUser]);

  const email = isGuest ? 'Mode Offline Lokal' : (user?.email || '-');

  // ── Handlers: Profile Edit ────────────────────────────────────────────────
  const handleEditClick = () => {
    if (isGuest) {
      setShowGuestModal(true);
      return;
    }
    setFormName(name);
    setFormTargetKalori(targetKalori);
    setFormWeight(weight);
    setFormHeight(height);
    setFormAge(age);
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updatedName = formName.trim() || name;
    const updatedTarget = Number(formTargetKalori) || 2000;
    const updatedWeight = Number(formWeight) || weight;
    const updatedHeight = Number(formHeight) || height;
    const updatedAge = Number(formAge) || age;

    setName(updatedName);
    setTargetKalori(updatedTarget);
    setWeight(updatedWeight);
    setHeight(updatedHeight);
    setAge(updatedAge);

    try {
      const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = {
        ...savedUser,
        nama: updatedName,
        target_kalori: updatedTarget,
        berat_badan: updatedWeight,
        tinggi_badan: updatedHeight,
        umur: updatedAge,
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      if (setUser) setUser(updatedUser);

      const token = localStorage.getItem('token');
      if (token) {
        const res = await updateUserProfile({
          nama: updatedName,
          target_kalori: updatedTarget,
          berat_badan: updatedWeight,
          tinggi_badan: updatedHeight,
          umur: updatedAge,
        });
        const serverUser = res?.data?.user;
        if (serverUser) {
          localStorage.setItem('user', JSON.stringify(serverUser));
          if (setUser) setUser(serverUser);
        }
      }
    } catch (err) {
      console.warn('API update failed, local profile updated:', err);
    }

    setIsEditModalOpen(false);
    showToast('Profil berhasil diperbarui!');
  };

  // ── Handlers: Health Conditions ───────────────────────────────────────────
  const handleOpenHealthModal = () => {
    if (isGuest) {
      setShowGuestModal(true);
      return;
    }
    setTempConditions([...healthConditions]);
    setIsHealthModalOpen(true);
  };

  const toggleConditionItem = (item) => {
    setTempConditions((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  };

  const addCustomCondition = (rawText) => {
    const cleaned = String(rawText || '').trim();
    if (!cleaned) return false;
    setTempConditions((prev) => {
      if (prev.some((c) => c.toLowerCase() === cleaned.toLowerCase())) return prev;
      return [...prev, cleaned];
    });
    return true;
  };

  const handleSaveHealthConditions = async () => {
    if (isGuest) {
      setIsHealthModalOpen(false);
      setShowGuestModal(true);
      return;
    }

    const cleaned = [...new Set(tempConditions.map((c) => String(c).trim()).filter(Boolean))];
    setHealthConditions(cleaned);
    localStorage.setItem('nutriscan_health_conditions', JSON.stringify(cleaned));

    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await updateUserProfile({ kondisi_medis: cleaned });
        const updatedUser = res?.data?.user;
        if (updatedUser) {
          localStorage.setItem('user', JSON.stringify(updatedUser));
          if (setUser) setUser(updatedUser);
        }
      } catch (err) {
        console.warn('Gagal menyimpan kondisi kesehatan ke server:', err);
        showToast('Gagal menyimpan ke server, tersimpan sementara secara lokal.');
        setIsHealthModalOpen(false);
        return;
      }
    }

    setIsHealthModalOpen(false);
    showToast('Kondisi kesehatan berhasil disimpan!');
  };

  // ── Handlers: Privacy & Security ──────────────────────────────────────────
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (isGuest) {
      setPasswordFeedback({
        type: 'error',
        text: 'Silakan masuk ke akun untuk mengubah kata sandi.',
      });
      return;
    }

    if (!oldPassword) {
      setPasswordFeedback({ type: 'error', text: 'Masukkan kata sandi lama.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', text: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }
    if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordFeedback({
        type: 'error',
        text: 'Kata sandi baru harus mengandung kombinasi huruf dan angka (tidak boleh hanya simbol).',
      });
      return;
    }
    if (newPassword === oldPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Kata sandi baru tidak boleh sama dengan kata sandi lama.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    try {
      await changeUserPassword({ oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({ type: 'success', text: 'Kata sandi berhasil diperbarui!' });
      setTimeout(() => {
        setPasswordFeedback(null);
        setIsPrivacyModalOpen(false);
        showToast('Kata sandi berhasil diperbarui!');
      }, 1200);
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Gagal memperbarui kata sandi. Coba lagi.',
      });
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Yakin ingin menghapus semua riwayat pindaian dan catatan makanan?')) {
      return;
    }

    try {
      if (!isGuest) {
        await deleteAllFoodLogs();
      }
      sessionStorage.removeItem('guest_logs');
      localStorage.removeItem('guest_logs');
      localStorage.removeItem('guestLogs');
      setIsPrivacyModalOpen(false);
      showToast('Seluruh riwayat pindaian berhasil dibersihkan!');
    } catch (err) {
      console.error('Gagal menghapus riwayat di server:', err);
      showToast(err.response?.data?.message || 'Gagal menghapus riwayat. Coba lagi.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return {
    navigate,
    isGuest,
    name,
    email,
    targetKalori,
    weight,
    height,
    age,
    healthConditions,
    toastMessage,
    isEditModalOpen,
    setIsEditModalOpen,
    isHealthModalOpen,
    setIsHealthModalOpen,
    isPrivacyModalOpen,
    setIsPrivacyModalOpen,
    isHelpModalOpen,
    setIsHelpModalOpen,
    showGuestModal,
    setShowGuestModal,
    formName,
    setFormName,
    formTargetKalori,
    setFormTargetKalori,
    formWeight,
    setFormWeight,
    formHeight,
    setFormHeight,
    formAge,
    setFormAge,
    tempConditions,
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showOldPass,
    setShowOldPass,
    showNewPass,
    setShowNewPass,
    showConfirmPass,
    setShowConfirmPass,
    passwordFeedback,
    openFaqIndex,
    setOpenFaqIndex,
    handleEditClick,
    handleSaveProfile,
    handleOpenHealthModal,
    toggleConditionItem,
    addCustomCondition,
    handleSaveHealthConditions,
    handleUpdatePassword,
    handleClearHistory,
    handleLogout,
  };
};