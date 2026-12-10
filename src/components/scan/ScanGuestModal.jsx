import React from 'react';
import { AlertCircle } from 'lucide-react';

const ScanGuestModal = ({ onNavigate }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl animate-fade-in-up flex flex-col items-center text-center">
      <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 text-orange-500">
        <AlertCircle size={32} />
      </div>
      <h3 className="text-xl font-extrabold text-gray-800 mb-2">Simpan Riwayat Harian?</h3>
      <p className="text-sm text-gray-500 mb-6">
        Hasil deteksi disimpan sementara. Login atau daftar untuk menyimpan selamanya dan melihat grafik nutrisi Anda.
      </p>
      <div className="w-full space-y-3">
        <button
          onClick={() => onNavigate('/login')}
          className="w-full py-3 bg-emerald-500 text-white font-bold rounded-lg shadow-md hover:bg-emerald-600 active:scale-95 transition"
        >
          Login / Register
        </button>
        <button
          onClick={() => onNavigate('/')}
          className="w-full py-3 bg-gray-100 text-gray-600 font-bold rounded-lg hover:bg-gray-200 active:scale-95 transition"
        >
          Nanti Saja
        </button>
      </div>
    </div>
  </div>
);

export default ScanGuestModal;
