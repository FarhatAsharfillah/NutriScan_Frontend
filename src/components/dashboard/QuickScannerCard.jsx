import React from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';

const QuickScannerCard = () => (
  <div className="bg-emerald-700 text-white p-6 rounded-xl shadow-sm">
    <span className="inline-block px-2.5 py-1 bg-white/15 rounded-lg text-[11px] font-bold uppercase tracking-wider mb-3">
      Pemindai Kamera
    </span>
    <h3 className="text-xl font-black tracking-tight leading-snug">
      Pindai Makanan &amp; Hitung Nutrisi
    </h3>
    <p className="text-emerald-100 text-xs font-medium mt-1.5 mb-4 leading-relaxed">
      Arahkan kamera ke hidangan untuk mendeteksi kalori, protein, karbohidrat, dan lemak secara otomatis.
    </p>
    <Link
      to="/scan"
      className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-700 font-black text-xs rounded-lg shadow-xs hover:bg-emerald-50 active:scale-95 transition-all"
    >
      <Camera size={16} strokeWidth={2.5} /> Buka Pemindai
    </Link>
  </div>
);

export default QuickScannerCard;
