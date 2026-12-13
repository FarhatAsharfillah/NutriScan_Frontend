import React from 'react';
import { useRegisterForm } from '../hooks/useRegisterForm';
import RegisterHeroPanel from '../components/auth/RegisterHeroPanel';
import RegisterFormCard from '../components/auth/RegisterFormCard';

const Register = () => {
  const { form, error, loading, handleChange, handleSubmit } = useRegisterForm();

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col lg:grid lg:grid-cols-12">
      {/* ─── PANEL KIRI: HERO BRANDING (Laptop/Desktop) ─── */}
      <RegisterHeroPanel />

      {/* ─── PANEL KANAN: FORM REGISTRASI (Full Responsive) ─── */}
      <div className="flex-1 lg:col-span-7 xl:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-14 min-h-screen">
        <div className="w-full max-w-xl">

          {/* Header Mobile Only */}
          <div className="text-center mb-8 lg:hidden">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-xl shadow-md mb-4 p-2.5">
              <img
                src="/NS_Putih.png"
                alt="NutriScan"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight">Buat Akun</h1>
            <p className="text-gray-500 mt-1 text-sm font-medium">Mulai perjalanan sehat kamu bersama NutriScan</p>
          </div>

          {/* Card */}
          <RegisterFormCard
            form={form}
            error={error}
            loading={loading}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />

          <p className="text-center text-xs text-slate-400 mt-6 font-medium">
            © 2026 UMY • NutriScan — Catatan Nutrisi Harian.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;