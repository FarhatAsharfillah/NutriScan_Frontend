import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Camera, ClipboardList } from 'lucide-react';

/* ══════════════════════════════════════════════════════════════
   Bottom Navigation — 3 tombol sesuai mockup:
   Home (kiri) | FAB Kamera bulat melayang (tengah) | History (kanan)
═══════════════════════════════════════════════════════════════ */
const BottomNav = () => {
  const location = useLocation();
  const isHome    = location.pathname === '/';
  const isHistory = location.pathname.startsWith('/history');

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
      {/* Barisan nav */}
      <div className="bg-white border-t border-gray-200 shadow-[0_-4px_24px_rgba(0,0,0,0.07)] px-6 pt-3 pb-safe flex items-center justify-between relative">

        {/* ── HOME ── */}
        <NavLink
          to="/"
          id="nav-home"
          className="flex flex-col items-center gap-1 min-w-[56px]"
        >
          <Home
            size={22}
            strokeWidth={isHome ? 2.5 : 1.8}
            className={`transition-colors ${isHome ? 'text-gray-900' : 'text-gray-400'}`}
          />
          <span
            className={`text-[10px] font-semibold transition-colors ${
              isHome ? 'text-gray-900' : 'text-gray-400'
            }`}
          >
            Home
          </span>
        </NavLink>

        {/* ── FAB KAMERA (tengah melayang) ── */}
        <NavLink
          to="/scan"
          id="nav-scan"
          className="absolute left-1/2 -translate-x-1/2 -top-6 flex flex-col items-center gap-1 group"
        >
          {/* Lingkaran besar abu-abu dengan shadow */}
          <div
            className="
              w-16 h-16 rounded-full
              bg-[#FF6B35] shadow-[0_8px_20px_rgba(255,107,53,0.4)] border-4 border-white
              flex items-center justify-center
              hover:bg-[#e85b27] active:scale-90
              transition-all duration-200
            "
          >
            <Camera size={26} className="text-white" strokeWidth={2.2} />
          </div>
        </NavLink>

        {/* Spacer tengah agar Home & History tetap di kiri & kanan */}
        <div className="w-16" aria-hidden="true" />

        {/* ── HISTORY ── */}
        <NavLink
          to="/history"
          id="nav-history"
          className="flex flex-col items-center gap-1 min-w-[56px]"
        >
          <ClipboardList
            size={22}
            strokeWidth={isHistory ? 2.5 : 1.8}
            className={`transition-colors ${isHistory ? 'text-gray-900' : 'text-gray-400'}`}
          />
          <span
            className={`text-[10px] font-semibold transition-colors ${
              isHistory ? 'text-gray-900' : 'text-gray-400'
            }`}
          >
            History
          </span>
        </NavLink>
      </div>
    </nav>
  );
};

export default BottomNav;
