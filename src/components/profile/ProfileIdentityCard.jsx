import React from 'react';
import { User, Edit2 } from 'lucide-react';

const ProfileIdentityCard = ({ name, email, isGuest, onEditClick }) => (
  <div className="bg-white rounded-xl p-8 shadow-xs border border-slate-100 flex flex-col items-center text-center">
    <div className="w-28 h-28 bg-slate-100 rounded-full flex items-center justify-center mb-5 relative shadow-inner border border-slate-200/60">
      <User size={54} className="text-slate-400" />
      <button
        onClick={onEditClick}
        title="Edit Profil"
        className="absolute bottom-1 right-1 w-9 h-9 bg-[#10B981] rounded-full flex items-center justify-center text-white border-[3px] border-white hover:bg-emerald-600 hover:scale-105 active:scale-95 transition-all shadow-md"
      >
        <Edit2 size={14} strokeWidth={2.5} />
      </button>
    </div>

    <h2 className="text-2xl font-black text-[#1E293B]">{name}</h2>
    <p className="text-[13px] font-bold text-slate-400 mt-1">{email}</p>

    {isGuest && (
      <div className="mt-5 px-4 py-2 bg-amber-50 text-[#F59E0B] border border-amber-200/60 rounded-lg text-xs font-black uppercase tracking-wider inline-block">
        Mode Tamu
      </div>
    )}
  </div>
);

export default ProfileIdentityCard;
