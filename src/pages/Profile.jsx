import React from 'react';
import {
  ChevronLeft, LogOut, Shield,
  HelpCircle, CheckCircle2,
} from 'lucide-react';
import { useProfileSettings } from '../hooks/useProfileSettings';
import SettingItem from '../components/profile/SettingItem';
import ProfileIdentityCard from '../components/profile/ProfileIdentityCard';
import PersonalInfoCard from '../components/profile/PersonalInfoCard';
import HealthConditionCard from '../components/profile/HealthConditionCard';
import EditProfileModal from '../components/profile/EditProfileModal';
import HealthConditionsModal from '../components/profile/HealthConditionsModal';
import PrivacySecurityModal from '../components/profile/PrivacySecurityModal';
import HelpCenterModal from '../components/profile/HelpCenterModal';
import ProfileGuestModal from '../components/profile/ProfileGuestModal';

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN SYSTEM
   Primary:   #10B981 (Fresh Emerald)
   Secondary: #FF6B35 (Warm Coral / CTA)
   Background:#F8FAFC (Slate Tint)
   Cards:     #FFFFFF (Surface White)
   Text:      #1E293B (Deep Slate)
   Macros:    Protein (#059669), Karbohidrat (#F59E0B), Lemak (#EF4444)
───────────────────────────────────────────────────────────────────────────── */

const Profile = () => {
  const s = useProfileSettings();

  return (
    <div className="w-full font-sans text-[#1E293B] pt-2 pb-28 md:py-4">

      {/* ─── TOAST NOTIFICATION ────────────────────────────────────────── */}
      {s.toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
          <div className="bg-[#1E293B] text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 border border-slate-700/50 backdrop-blur-md">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="text-xs font-semibold leading-snug flex-1">{s.toastMessage}</p>
          </div>
        </div>
      )}

      {/* ─── Header ─── */}
      <div className="w-full pb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => s.navigate(-1)}
            className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-[#10B981] hover:bg-emerald-50 shadow-xs transition"
            aria-label="Kembali"
          >
            <ChevronLeft size={22} />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-[#1E293B]">Profil Saya</h1>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">Kelola data fisik, target nutrisi, dan preferensi kesehatan</p>
          </div>
        </div>
        <div className="w-10" />
      </div>

      {/* ─── Grid Utama (Full Responsive di Laptop) ─── */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Kolom Kiri: 4/12 di Desktop */}
        <div className="lg:col-span-4 xl:col-span-4 flex flex-col gap-6">
          <ProfileIdentityCard
            name={s.name}
            email={s.email}
            isGuest={s.isGuest}
            onEditClick={s.handleEditClick}
          />

          {/* Tombol Logout */}
          <button
            onClick={s.handleLogout}
            className="hidden md:flex w-full bg-white hover:bg-red-50 text-[#EF4444] border border-slate-100 font-extrabold py-5 rounded-xl shadow-xs items-center justify-center gap-3 transition-colors active:scale-95"
          >
            <LogOut size={22} strokeWidth={2.5} /> Keluar dari Akun
          </button>
        </div>

        {/* Kolom Kanan: 8/12 di Desktop */}
        <div className="lg:col-span-8 xl:col-span-8 flex flex-col gap-6">
          <PersonalInfoCard
            targetKalori={s.targetKalori}
            weight={s.weight}
            height={s.height}
            age={s.age}
            onEditClick={s.handleEditClick}
          />

          <HealthConditionCard
            healthConditions={s.healthConditions}
            onOpen={s.handleOpenHealthModal}
          />

          {/* Kartu Settings (Interactive Items) */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-100 overflow-hidden py-2">
            <h3 className="text-[16px] font-black text-[#1E293B] px-7 pt-5 pb-3">Pengaturan Aplikasi</h3>
            <div className="divide-y divide-slate-100 px-2">
              <SettingItem
                icon={Shield}
                title="Privasi & Keamanan"
                desc="Kata sandi & pembersihan riwayat"
                onClick={() => s.setIsPrivacyModalOpen(true)}
              />
              <SettingItem
                icon={HelpCircle}
                title="Pusat Bantuan"
                desc="Panduan & bantuan NutriScan"
                onClick={() => s.setIsHelpModalOpen(true)}
              />
            </div>
          </div>

          {/* Tombol Logout Khusus Mobile */}
          <button
            onClick={s.handleLogout}
            className="md:hidden w-full bg-white text-[#EF4444] border border-slate-100 font-extrabold py-5 rounded-xl shadow-xs flex items-center justify-center gap-3 active:scale-95 mt-2"
          >
            <LogOut size={22} strokeWidth={2.5} /> Keluar dari Akun
          </button>
        </div>
      </div>

      {/* ─── MODALS ──────────────────────────────────────────────────────── */}
      <EditProfileModal
        isOpen={s.isEditModalOpen}
        onClose={() => s.setIsEditModalOpen(false)}
        onSubmit={s.handleSaveProfile}
        formName={s.formName}
        setFormName={s.setFormName}
        formTargetKalori={s.formTargetKalori}
        setFormTargetKalori={s.setFormTargetKalori}
        formWeight={s.formWeight}
        setFormWeight={s.setFormWeight}
        formHeight={s.formHeight}
        setFormHeight={s.setFormHeight}
        formAge={s.formAge}
        setFormAge={s.setFormAge}
      />

      <HealthConditionsModal
        isOpen={s.isHealthModalOpen}
        onClose={() => s.setIsHealthModalOpen(false)}
        tempConditions={s.tempConditions}
        onToggleCondition={s.toggleConditionItem}
        onAddCustomCondition={s.addCustomCondition}
        onSave={s.handleSaveHealthConditions}
      />

      <PrivacySecurityModal
        isOpen={s.isPrivacyModalOpen}
        onClose={() => s.setIsPrivacyModalOpen(false)}
        passwordFeedback={s.passwordFeedback}
        onSubmitPassword={s.handleUpdatePassword}
        oldPassword={s.oldPassword}
        setOldPassword={s.setOldPassword}
        newPassword={s.newPassword}
        setNewPassword={s.setNewPassword}
        confirmPassword={s.confirmPassword}
        setConfirmPassword={s.setConfirmPassword}
        showOldPass={s.showOldPass}
        setShowOldPass={s.setShowOldPass}
        showNewPass={s.showNewPass}
        setShowNewPass={s.setShowNewPass}
        showConfirmPass={s.showConfirmPass}
        setShowConfirmPass={s.setShowConfirmPass}
        onClearHistory={s.handleClearHistory}
      />

      <HelpCenterModal
        isOpen={s.isHelpModalOpen}
        onClose={() => s.setIsHelpModalOpen(false)}
        openFaqIndex={s.openFaqIndex}
        setOpenFaqIndex={s.setOpenFaqIndex}
      />

      <ProfileGuestModal
        isOpen={s.showGuestModal}
        onRegister={() => s.navigate('/register')}
        onClose={() => s.setShowGuestModal(false)}
      />
    </div>
  );
};

export default Profile;
