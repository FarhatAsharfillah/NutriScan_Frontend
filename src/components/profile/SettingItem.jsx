import React from 'react';
import { ChevronLeft } from 'lucide-react';

const SettingItem = ({ icon: Icon, title, desc, onClick }) => (
  <div
    onClick={onClick}
    className="flex items-center justify-between p-5 hover:bg-slate-50 transition-colors cursor-pointer group"
  >
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-xs transition-all">
        <Icon size={18} className="text-slate-600" />
      </div>
      <div>
        <h4 className="text-[14px] font-extrabold text-[#1E293B]">{title}</h4>
        <p className="text-[11px] font-medium text-slate-400 mt-0.5">{desc}</p>
      </div>
    </div>
    <ChevronLeft size={16} className="text-slate-300 transform rotate-180 group-hover:text-[#10B981] transition-colors" />
  </div>
);

export default SettingItem;
