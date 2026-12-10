import React from 'react';
import { AlertCircle } from 'lucide-react';

const ProfileGuestModal = ({ isOpen, onRegister, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl p-8 w-full max-w-sm shadow-2xl animate-slide-up text-center border-4 border-white">
        <div className="w-24 h-24 bg-emerald-50 rounded-lg flex items-center justify-center mx-auto mb-6 text-[#10B981]">
          <AlertCircle size={42} strokeWidth={2.5} />
        </div>
        <h3 className="text-2xl font-black text-[#1E293B] mb-3">Fitur Terkunci</h3>
        <p className="text-[14px] text-slate-500 mb-8 leading-relaxed px-1 font-medium">
          Fitur ini khusus pengguna terdaftar. Silakan daftar akun gratis untuk menyesuaikan target kalori dan profil kesehatan Anda!
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onRegister}
            className="w-full py-4 bg-[#10B981] text-white font-black rounded-lg shadow-lg shadow-emerald-200/50 hover:bg-emerald-600 active:scale-95 transition-all text-sm uppercase tracking-wide"
          >
            Daftar Akun Gratis
          </button>
          <button
            onClick={onClose}
            className="w-full py-4 bg-slate-100 text-slate-600 font-black rounded-lg hover:bg-slate-200 active:scale-95 transition-all text-sm uppercase tracking-wide"
          >
            Kembali
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileGuestModal;
