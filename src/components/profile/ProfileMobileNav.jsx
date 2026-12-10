import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Calendar, Camera, Shield, User } from 'lucide-react';

const NavItem = ({ to, icon: Icon, label, active }) => (
  <Link to={to} className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl hover:bg-slate-50 transition-colors">
    <Icon size={22} className={active ? 'text-[#10B981]' : 'text-slate-400'} strokeWidth={active ? 2.5 : 2} />
    <span className={`text-[10px] font-bold mt-1 ${active ? 'text-[#10B981]' : 'text-slate-400'}`}>{label}</span>
  </Link>
);

const ProfileMobileNav = () => (
  <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[360px] bg-white/95 backdrop-blur-xl rounded-[32px] shadow-[0_12px_40px_rgb(0,0,0,0.12)] p-2.5 flex items-center justify-around z-40 border border-slate-100">
    <NavItem to="/" icon={Home} label="Beranda" />
    <NavItem to="/history" icon={Calendar} label="Riwayat" />

    {/* Tombol Kamera Tengah (Warm Coral) */}
    <div className="relative -top-7">
      <Link to="/scan" className="w-[68px] h-[68px] bg-[#FF6B35] rounded-full flex items-center justify-center shadow-lg shadow-orange-300/50 text-white hover:scale-105 transition-all border-4 border-white">
        <Camera size={28} strokeWidth={2.5} />
      </Link>
    </div>

    <NavItem to="#" icon={Shield} label="Tips" />
    <NavItem to="/profile" icon={User} label="Profil" active />
  </div>
);

export default ProfileMobileNav;
