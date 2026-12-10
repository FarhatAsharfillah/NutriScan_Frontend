import React from 'react';
import { X, Check } from 'lucide-react';

const EditProfileModal = ({
  isOpen,
  onClose,
  onSubmit,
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
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-md shadow-2xl border border-slate-100 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div>
            <h3 className="text-xl font-black text-[#1E293B]">Edit Profil</h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Perbarui data diri dan target nutrisi kamu</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-[#1E293B] hover:bg-slate-200 transition"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              required
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
              Target Kalori / Hari <span className="text-slate-400 font-normal lowercase">(kkal)</span>
            </label>
            <input
              type="number"
              value={formTargetKalori}
              onChange={(e) => setFormTargetKalori(e.target.value)}
              placeholder="2000"
              min="500"
              max="10000"
              required
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                Berat Badan <span className="text-slate-400 font-normal lowercase">(kg)</span>
              </label>
              <input
                type="number"
                value={formWeight}
                onChange={(e) => setFormWeight(e.target.value)}
                placeholder="65"
                min="20"
                max="300"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                Tinggi Badan <span className="text-slate-400 font-normal lowercase">(cm)</span>
              </label>
              <input
                type="number"
                value={formHeight}
                onChange={(e) => setFormHeight(e.target.value)}
                placeholder="170"
                min="50"
                max="250"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
              Umur <span className="text-slate-400 font-normal lowercase">(thn)</span>
            </label>
            <input
              type="number"
              value={formAge}
              onChange={(e) => setFormAge(e.target.value)}
              placeholder="22"
              min="5"
              max="120"
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm text-[#1E293B] font-semibold focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition active:scale-95 text-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-200/50 transition active:scale-95 text-sm flex items-center justify-center gap-2"
            >
              <Check size={16} strokeWidth={2.5} />
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
