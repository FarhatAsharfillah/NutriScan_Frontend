import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PeriodNavigator = ({
  label,
  offset = 0,
  shortResetLabel = 'Hari ini',
  onPrev,
  onNext,
  onReset,
}) => {
  const isCurrent = offset >= 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl px-2 py-1.5 flex items-center justify-between gap-2 shadow-xs">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Periode sebelumnya"
        title="Periode sebelumnya"
        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-emerald-50 hover:text-[#10B981] active:scale-95 transition shrink-0"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="flex items-center justify-center gap-2 min-w-0 flex-wrap">
        <span className="text-[13px] font-bold text-[#1E293B] capitalize truncate">
          {label}
        </span>
        {!isCurrent && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] font-bold text-[#10B981] bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 px-2.5 py-0.5 rounded-full transition shrink-0"
          >
            {shortResetLabel}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={isCurrent}
        aria-label="Periode berikutnya"
        title={isCurrent ? 'Sudah pada periode terbaru' : 'Periode berikutnya'}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-emerald-50 hover:text-[#10B981] active:scale-95 transition shrink-0 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-600"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

export default PeriodNavigator;
