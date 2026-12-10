import React, { useEffect } from 'react';
import { TrendingUp, X } from 'lucide-react';
import AnalyticsBody from './AnalyticsBody';

const AnalyticsModal = ({ isOpen, onClose, weeklyChart, summaryStats, targetKalori, subtitle = '', periodInfo = {} }) => {
  /* Lock body scroll while open */
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else        document.body.style.overflow = '';
    return ()  => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center lg:hidden"
      aria-modal="true"
      role="dialog"
      aria-label="Analitik & Tren Nutrisi"
    >
      {/* ── Backdrop ── */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        style={{ animation: 'nsModalFadeIn 0.2s ease forwards' }}
        onClick={onClose}
      />

      {/* ── Modal Card ── */}
      <div
        className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-xl sm:rounded-xl shadow-2xl max-h-[92vh] overflow-y-auto"
        style={{ animation: 'nsModalSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards' }}
      >
        {/* Top drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* ── Header ── */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 flex items-center justify-between px-6 pt-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
              <TrendingUp size={18} className="text-[#10B981]" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-[16px] font-black text-[#1E293B] leading-none">Analitik &amp; Tren Nutrisi</h2>
              <p className="text-[11px] text-slate-400 font-semibold mt-0.5">{subtitle || periodInfo?.analyticsSubtitle || ''}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-[#1E293B] active:scale-90 transition-all"
            aria-label="Tutup modal"
          >
            <X size={17} strokeWidth={2.5} />
          </button>
        </div>

        <div className="px-6 py-6">
          <AnalyticsBody
            weeklyChart={weeklyChart}
            summaryStats={summaryStats}
            targetKalori={targetKalori}
            periodInfo={periodInfo}
          />
        </div>
        {/* Bottom padding */}
        <div className="h-6" />
      </div>
    </div>
  );
};

export default AnalyticsModal;
