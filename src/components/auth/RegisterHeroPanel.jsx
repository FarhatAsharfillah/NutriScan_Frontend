import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { REGISTER_BENEFITS } from '../../constants/authContent';

const RegisterHeroPanel = () => (
  <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-900 text-white p-12 xl:p-14 flex-col justify-between relative overflow-hidden">
    <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
    <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-300/20 rounded-full blur-3xl pointer-events-none" />

    <div className="flex items-center gap-3 relative z-10">
      <div className="w-11 h-11 bg-emerald-600 rounded-xl flex items-center justify-center p-1.5 shadow-md border border-white/20">
        <img
          src="/NS_Putih.png"
          alt="NutriScan"
          className="w-full h-full object-contain"
        />
      </div>
      <div>
        <span className="text-2xl font-black tracking-tight leading-none block">NutriScan</span>
        <span className="text-[11px] font-bold tracking-wider text-emerald-200 uppercase">Catatan Nutrisi Harian</span>
      </div>
    </div>

    <div className="relative z-10 my-auto py-10 max-w-md">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 text-emerald-100 text-xs font-bold mb-6">
        <span>Mulai Gaya Hidup Sehat Hari Ini</span>
      </div>

      <h2 className="text-3xl xl:text-4xl font-black leading-tight tracking-tight mb-5">
        Daftar Akun &amp; Capai Target Kalori Kamu
      </h2>

      <p className="text-emerald-100/90 text-sm leading-relaxed mb-8 font-medium">
        Simpan histori makanan secara permanen, atur target kalori harian sesuai kebutuhanmu, dan dapatkan tren nutrisi lengkap setiap minggunya.
      </p>

      <div className="space-y-3">
        {REGISTER_BENEFITS.map((text, idx) => (
          <div key={idx} className="flex items-center gap-3 bg-white/10 backdrop-blur-xs p-3 rounded-lg border border-white/10">
            <div className="w-5 h-5 rounded-full bg-emerald-400 text-emerald-950 flex items-center justify-center shrink-0">
              <CheckCircle2 size={14} strokeWidth={2.5} />
            </div>
            <span className="text-xs font-bold text-white">{text}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-emerald-200/80 font-medium">
      © 2026 Universitas Muhammadiyah Yogyakarta (UMY). NutriScan.
    </div>
  </div>
);

export default RegisterHeroPanel;