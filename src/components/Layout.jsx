import React from 'react';
import { NavLink, Link, useNavigate, Outlet } from 'react-router-dom';
import { Home, Camera, Calendar, User, LogOut, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, isGuest, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen font-sans">

      {/* ─── TOP NAVBAR (Tampil HANYA di Layar Laptop/Desktop - Full Width) ─── */}
      <header className="hidden md:block w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 shadow-xs">
        <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-6 lg:px-10 py-3.5 flex items-center justify-between">

          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center p-1.5 shadow-xs group-hover:scale-105 transition-transform">
              <img
                src="/NS_Putih.png"
                alt="NutriScan"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-xl font-black text-[#1E293B] tracking-tight block leading-none">NutriScan</span>
              <span className="text-[10px] text-emerald-600 font-bold tracking-wider uppercase">Catatan Nutrisi Harian</span>
            </div>
          </Link>

          {/* Menu Navigasi Desktop */}
          <div className="flex items-center gap-2 bg-slate-50/80 p-1.5 rounded-xl border border-slate-200/60">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `px-4 py-2 text-sm font-extrabold flex items-center gap-2 rounded-lg transition-all ${isActive ? 'bg-white text-[#10B981] shadow-xs' : 'text-slate-600 hover:text-[#10B981] hover:bg-white/50'}`}
            >
              <Home size={18} strokeWidth={2.2} /> Beranda
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) => `px-4 py-2 text-sm font-extrabold flex items-center gap-2 rounded-lg transition-all ${isActive ? 'bg-white text-[#10B981] shadow-xs' : 'text-slate-600 hover:text-[#10B981] hover:bg-white/50'}`}
            >
              <Calendar size={18} strokeWidth={2.2} /> Riwayat
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `px-4 py-2 text-sm font-extrabold flex items-center gap-2 rounded-lg transition-all ${isActive ? 'bg-white text-[#10B981] shadow-xs' : 'text-slate-600 hover:text-[#10B981] hover:bg-white/50'}`}
            >
              <User size={18} strokeWidth={2.2} /> Profil
            </NavLink>
          </div>

          {/* Action Buttons: Pindai & User/Logout */}
          <div className="flex items-center gap-3">
            <Link
              to="/scan"
              className="flex items-center gap-2 px-5 py-2.5 bg-[#FF6B35] text-white text-sm font-extrabold rounded-xl shadow-sm hover:bg-[#e85b27] hover:scale-105 active:scale-95 transition-all"
            >
              <Camera size={18} strokeWidth={2.2} /> Pindai
            </Link>

            <Link
              to="/profile"
              className="hidden lg:flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200/70 rounded-xl hover:bg-emerald-50 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-[#10B981] flex items-center justify-center font-bold text-xs">
                {isGuest ? 'T' : (user?.nama?.[0] || 'U')}
              </div>
              <span className="text-xs font-bold text-slate-700 max-w-[100px] truncate">
                {isGuest ? 'Tamu' : (user?.nama?.split(' ')[0] || 'User')}
              </span>
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-500 text-sm font-extrabold rounded-xl hover:bg-red-100 hover:scale-105 active:scale-95 transition-all"
              title="Keluar"
            >
              <LogOut size={16} strokeWidth={2.5} /> Keluar
            </button>
          </div>

        </div>
      </header>

      {/* ─── CONTAINER KONTEN (Fleksibel & Full Width di Laptop) ─── */}
      <main className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-36 md:pb-12 min-h-[calc(100vh-80px)] relative">
        {children || <Outlet />}
      </main>

      {/* ─── BOTTOM NAVIGATION (Tampil HANYA di Layar Mobile) ─── */}
      {/* 5 tab: Beranda, Riwayat, [Scan FAB tengah], Analitik, Profil */}
      <div className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 w-[92%] max-w-[380px] bg-white/95 backdrop-blur-xl rounded-[32px] shadow-[0_12px_40px_rgb(0,0,0,0.13)] px-3 py-1.5 flex items-center justify-between z-50 border border-slate-100/80">

        {/* Tab 1: Beranda */}
        <NavLink to="/" end className="group flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all">
          {({ isActive }) => (
            <>
              <Home
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}
              />
              <span className={`text-[10px] font-bold mt-0.5 ${isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}`}>
                Beranda
              </span>
            </>
          )}
        </NavLink>

        {/* Tab 2: Riwayat */}
        <NavLink to="/history" className="group flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all">
          {({ isActive }) => (
            <>
              <Calendar
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}
              />
              <span className={`text-[10px] font-bold mt-0.5 ${isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}`}>
                Riwayat
              </span>
            </>
          )}
        </NavLink>

        {/* Tab 3: Scan FAB (Tengah, Floating) */}
        <div className="relative -top-5 mx-1 flex-shrink-0">
          <Link
            to="/scan"
            id="btn-scan-fab"
            className="w-[64px] h-[64px] bg-[#FF6B35] text-white rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(255,107,53,0.40)] hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all border-4 border-[#F8FAFC]"
          >
            <Camera size={26} strokeWidth={2.3} />
          </Link>
        </div>

        {/* Tab 4: Analitik */}
        <NavLink to="/stats" className="group flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all">
          {({ isActive }) => (
            <>
              <BarChart3
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}
              />
              <span className={`text-[10px] font-bold mt-0.5 ${isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}`}>
                Analitik
              </span>
            </>
          )}
        </NavLink>

        {/* Tab 5: Profil */}
        <NavLink to="/profile" className="group flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all">
          {({ isActive }) => (
            <>
              <User
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}
              />
              <span className={`text-[10px] font-bold mt-0.5 ${isActive ? 'text-[#10B981]' : 'text-slate-400 group-hover:text-[#10B981]'}`}>
                Profil
              </span>
            </>
          )}
        </NavLink>

      </div>
    </div>
  );
};

export default Layout;