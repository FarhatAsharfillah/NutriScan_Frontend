import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, CheckCircle2, UserPlus } from 'lucide-react';
import { loginUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, loginAsGuest } = useAuth();
  const passwordInputRef = useRef(null);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isEmailNotFound, setIsEmailNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prev) => ({ ...prev, [id]: value }));
    if (id === 'email' && isEmailNotFound) {
      setIsEmailNotFound(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsEmailNotFound(false);
    setLoading(true);

    try {
      const { token, user } = await loginUser(form);
      login(user, token);
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      const code = err.response?.data?.code;
      const message = err.response?.data?.message;

      if (code === 'EMAIL_NOT_FOUND' || status === 404) {
        setIsEmailNotFound(true);
        setError(message || 'Email belum terdaftar.');
      } else if (code === 'INVALID_PASSWORD' || status === 401) {
        setForm((prev) => ({ ...prev, password: '' }));
        setError(message || 'Password yang Anda masukkan salah.');
        setTimeout(() => {
          passwordInputRef.current?.focus();
        }, 0);
      } else {
        setError(message || 'Login gagal. Periksa email & password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    loginAsGuest();
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col lg:grid lg:grid-cols-12">

      {/* ─── PANEL KIRI: HERO BRANDING (Tampil HANYA di Laptop/Desktop) ─── */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-900 text-white p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-300/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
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

        {/* Main Pitch */}
        <div className="relative z-10 my-auto py-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 text-emerald-100 text-xs font-bold mb-6">
            <span>Pemindai Makanan &amp; Catatan Nutrisi</span>
          </div>

          <h2 className="text-4xl xl:text-5xl font-black leading-tight tracking-tight mb-5">
            Pantau Pola Makan &amp; Nutrisi Lebih Mudah
          </h2>

          <p className="text-emerald-100/90 text-base leading-relaxed mb-8 font-medium">
            Foto makanan Anda untuk mengenali kalori, protein, karbohidrat, dan lemak secara otomatis dalam hitungan detik. Capai target kesehatan harian dengan lebih terukur.
          </p>

          {/* Feature Bullets */}
          <div className="space-y-4">
            {[
              { title: 'Scan Makanan Instan', desc: 'Kenali aneka menu makanan lokal Indonesia via kamera' },
              { title: 'Rincian Makronutrisi Akurat', desc: 'Kalkulasi otomatis kalori, protein, karbohidrat, dan lemak berbasis TKPI' },
              { title: 'Grafik & Riwayat Harian', desc: 'Pantau konsistensi dan asupan nutrisi Anda dari waktu ke waktu' },
            ].map((feat, idx) => (
              <div key={idx} className="flex items-start gap-3.5 bg-white/10 backdrop-blur-xs p-3.5 rounded-lg border border-white/10">
                <div className="w-6 h-6 rounded-full bg-emerald-400 text-emerald-950 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 size={16} strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white">{feat.title}</h4>
                  <p className="text-xs text-emerald-100/80 mt-0.5">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Note */}
        <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-emerald-200/80 font-medium flex items-center justify-between">
          <span>© 2026 Universitas Muhammadiyah Yogyakarta (UMY). NutriScan.</span>
          <span className="bg-white/15 px-3 py-1 rounded-full text-[11px] font-bold">Versi Web &amp; Desktop</span>
        </div>
      </div>

      {/* ─── PANEL KANAN: FORM LOGIN (Full Responsive) ─── */}
      <div className="flex-1 lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-16 min-h-screen">
        <div className="w-full max-w-md">

          {/* Mobile Header (Hidden di Laptop) */}
          <div className="text-center mb-8 lg:hidden">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-xl shadow-md mb-4 p-2.5">
              <img
                src="/NS_Putih.png"
                alt="NutriScan"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight">NutriScan</h1>
            <p className="text-gray-500 mt-1 text-sm font-medium">Catatan Nutrisi Harian</p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-8 sm:p-10">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-[#1E293B] tracking-tight">Selamat Datang</h2>
              <p className="text-slate-500 text-sm font-medium mt-1">Masuk ke akun NutriScan Anda untuk melanjutkan</p>
            </div>

            {error && (
              <div
                className={`mb-5 px-4 py-3.5 rounded-xl border text-sm animate-in fade-in ${isEmailNotFound
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-red-600'
                  }`}
              >
                <p className="font-bold">{error}</p>
                {isEmailNotFound && (
                  <div className="mt-2.5 pt-2.5 border-t border-amber-200/80 flex flex-col gap-2">
                    <p className="text-xs text-amber-800 font-medium leading-relaxed">
                      Akun dengan email ini belum tersedia. Yuk buat akun baru untuk mulai mencatat nutrisi harianmu.
                    </p>
                    <Link
                      to="/register"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors"
                    >
                      <UserPlus size={14} strokeWidth={2.5} />
                      Daftar Akun Sekarang
                    </Link>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail size={18} className="text-emerald-500" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="email@kamu.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-gray-50/80 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all placeholder-gray-400 font-medium"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock size={18} className="text-emerald-500" />
                  </div>
                  <input
                    ref={passwordInputRef}
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Masukkan password akun"
                    required
                    className="w-full pl-10 pr-10 py-3 rounded-2xl border border-gray-200 bg-gray-50/80 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all placeholder-gray-400 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-emerald-500 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Tombol Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold text-sm rounded-2xl shadow-md shadow-emerald-200/50 hover:shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Memverifikasi...
                  </span>
                ) : (
                  'Masuk ke Akun'
                )}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-wider font-bold">
                <span className="px-3 bg-white text-slate-400">Atau Akses Cepat</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGuestLogin}
              className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm rounded-lg active:scale-95 transition-all duration-200 flex justify-center items-center gap-2"
            >
              Masuk sebagai Tamu
            </button>

            <p className="text-center text-sm text-slate-500 font-medium mt-6">
              Belum punya akun?{' '}
              <Link to="/register" className="text-emerald-600 font-extrabold hover:underline">
                Daftar sekarang
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6 font-medium">
            © 2026 UMY • NutriScan — Catatan Nutrisi Harian.
          </p>
        </div>
      </div>

    </div>
  );
};

export default Login;