import React from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, Target, Weight, Ruler, Users, Calendar } from 'lucide-react';
import Spinner from '../common/Spinner';
import InputField from './InputField';

const RegisterFormCard = ({ form, error, loading, onChange, onSubmit }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-7 sm:p-10">
    <div className="mb-6 hidden lg:block">
      <h2 className="text-2xl font-black text-[#1E293B] tracking-tight">Pendaftaran Akun Baru</h2>
      <p className="text-slate-500 text-sm font-medium mt-1">Lengkapi data diri dan target kalori harian Anda</p>
    </div>
    {error && (
      <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
        <span className="font-semibold">Error:</span> {error}
      </div>
    )}

    <form onSubmit={onSubmit}>
      <InputField icon={User} label="Nama Lengkap" id="nama" value={form.nama} onChange={onChange} placeholder="John Doe" required />
      <InputField icon={Mail} label="Email" type="email" id="email" value={form.email} onChange={onChange} placeholder="email@kamu.com" required />
      <InputField icon={Lock} label="Password" type="password" id="password" value={form.password} onChange={onChange} placeholder="Min. 6 karakter (huruf & angka)" required />

      {/* Grid 2 kolom */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label htmlFor="berat_badan" className="block text-sm font-semibold text-gray-700 mb-1.5">Berat (kg)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Weight size={17} className="text-emerald-500" />
            </div>
            <input
              id="berat_badan"
              type="number"
              value={form.berat_badan}
              onChange={onChange}
              placeholder="65"
              required
              min="1"
              className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>
        </div>
        <div>
          <label htmlFor="tinggi_badan" className="block text-sm font-semibold text-gray-700 mb-1.5">Tinggi (cm)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Ruler size={17} className="text-emerald-500" />
            </div>
            <input
              id="tinggi_badan"
              type="number"
              value={form.tinggi_badan}
              onChange={onChange}
              placeholder="170"
              required
              min="1"
              className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Grid 2 kolom untuk Umur dan Target Kalori */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label htmlFor="umur" className="block text-sm font-semibold text-gray-700 mb-1.5">Umur (thn)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar size={17} className="text-emerald-500" />
            </div>
            <input
              id="umur"
              type="number"
              value={form.umur}
              onChange={onChange}
              placeholder="23"
              required
              min="1"
              className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>
        </div>
        <div>
          <label htmlFor="target_kalori" className="block text-sm font-semibold text-gray-700 mb-1.5">Target (kkal)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Target size={17} className="text-emerald-500" />
            </div>
            <input
              id="target_kalori"
              type="number"
              value={form.target_kalori}
              onChange={onChange}
              placeholder="2000"
              required
              min="1"
              className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all placeholder-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Jenis Kelamin */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Jenis Kelamin</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Users size={18} className="text-emerald-500" />
          </div>
          <select
            id="jenis_kelamin"
            value={form.jenis_kelamin}
            onChange={onChange}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all appearance-none"
          >
            <option value="laki-laki">Laki-laki</option>
            <option value="perempuan">Perempuan</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl shadow-lg hover:from-emerald-600 hover:to-teal-600 active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Spinner size="h-5 w-5" color="text-white" />
            Mendaftar...
          </span>
        ) : (
          'Daftar Sekarang'
        )}
      </button>
    </form>

    <p className="text-center text-sm text-gray-500 mt-5">
      Sudah punya akun?{' '}
      <Link to="/login" className="text-emerald-600 font-semibold hover:underline">
        Masuk di sini
      </Link>
    </p>
  </div>
);

export default RegisterFormCard;