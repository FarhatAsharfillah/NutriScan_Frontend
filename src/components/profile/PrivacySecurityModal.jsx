import React from 'react';
import {
  Shield, X, CheckCircle2, AlertCircle,
  Eye, EyeOff, Lock, Trash2,
} from 'lucide-react';

const PrivacySecurityModal = ({
  isOpen,
  onClose,
  passwordFeedback,
  onSubmitPassword,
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
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-md shadow-2xl border border-slate-100 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#10B981] flex items-center justify-center">
              <Shield size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#1E293B]">Privasi & Keamanan</h3>
              <p className="text-xs text-slate-400 font-medium">Ubah kata sandi & kontrol data kamu</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-[#1E293B] hover:bg-slate-200 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Feedback alert */}
        {passwordFeedback && (
          <div className={`p-3 rounded-2xl text-xs font-bold mb-4 flex items-center gap-2 ${
            passwordFeedback.type === 'success'
              ? 'bg-emerald-50 text-[#10B981] border border-emerald-200'
              : 'bg-red-50 text-[#EF4444] border border-red-200'
          }`}>
            {passwordFeedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{passwordFeedback.text}</span>
          </div>
        )}

        {/* Form Ubah Kata Sandi */}
        <form onSubmit={onSubmitPassword} className="space-y-3.5 mb-6">
          <span className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">
            Ubah Kata Sandi
          </span>

          {/* Kata Sandi Lama */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Kata Sandi Lama
            </label>
            <div className="relative">
              <input
                type={showOldPass ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowOldPass(!showOldPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showOldPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Kata Sandi Baru */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                type={showNewPass ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowNewPass(!showNewPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Konfirmasi Kata Sandi Baru */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                type={showConfirmPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPass(!showConfirmPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold rounded-2xl shadow-xs transition active:scale-95 text-xs flex items-center justify-center gap-2 mt-2"
          >
            <Lock size={15} /> Simpan Kata Sandi Baru
          </button>
        </form>

        {/* Danger Zone: Hapus Riwayat Scan */}
        <div className="pt-4 border-t border-slate-100">
          <span className="block text-xs font-extrabold text-[#EF4444] uppercase tracking-wider mb-2">
            Zona Bahaya
          </span>
          <div className="p-4 rounded-2xl bg-red-50/70 border border-red-100 flex flex-col gap-3">
            <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
              Hapus seluruh data foto makanan dan log kalori yang tersimpan di perangkat ini. Tindakan ini tidak dapat dibatalkan.
            </p>
            <button
              type="button"
              onClick={onClearHistory}
              className="w-full py-2.5 bg-white border border-red-200 text-[#EF4444] font-bold text-xs rounded-xl hover:bg-red-50 active:scale-95 transition flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Trash2 size={14} /> Hapus Riwayat Scan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacySecurityModal;
