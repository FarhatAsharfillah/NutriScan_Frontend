import React from 'react';
import { Camera } from 'lucide-react';
import { SCAN_GUIDE_STEPS } from '../../constants/scanConfig';

const ScanGuideCard = () => (
  <div className="hidden lg:flex flex-col gap-5 bg-white rounded-xl p-6 shadow-sm border border-slate-200/80">
    <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
      <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#10B981] flex items-center justify-center shadow-xs">
        <Camera size={20} />
      </div>
      <div>
        <h2 className="text-base font-black text-[#1E293B]">Cara Pemakaian</h2>
        <p className="text-xs text-slate-400 font-medium">Langkah singkat menghitung nutrisi makanan</p>
      </div>
    </div>
    <div className="divide-y divide-slate-100">
      {SCAN_GUIDE_STEPS.map(([title, desc], i) => (
        <div key={i} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
          <div>
            <h4 className="text-xs font-bold text-[#1E293B]">{title}</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ScanGuideCard;
