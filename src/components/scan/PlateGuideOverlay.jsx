import React from 'react';

const GUIDE_TEXT_BY_SHAPE = {
  circle: 'Jarak ideal ±20–30 cm • Posisikan seluruh piring di dalam lingkaran',
  square: 'Jarak ideal ±20–30 cm • Posisikan wadah makanan di dalam kotak',
  none:   'Jarak ideal ±20–30 cm • Arahkan kamera ke seluruh hidangan',
};

const PlateGuideOverlay = ({ guideShape = 'circle' }) => {
  const showFrame = guideShape !== 'none';
  const bottomText = GUIDE_TEXT_BY_SHAPE[guideShape] || GUIDE_TEXT_BY_SHAPE.circle;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-center select-none overflow-hidden">
      {showFrame && (
        <>
          {/* Corner framing brackets — 4 sudut area kamera (di bawah bar kontrol atas) */}
          <span className="absolute top-14 left-4 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
          <span className="absolute top-14 right-4 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
          <span className="absolute bottom-14 sm:bottom-16 left-4 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
          <span className="absolute bottom-14 sm:bottom-16 right-4 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-white/80 rounded-br-lg" />

          {/* Garis aksis tengah halus */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/15" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-white/15" />
        </>
      )}

      {/* Bingkai panduan tengah: Bulat */}
      {guideShape === 'circle' && (
        <div className="relative w-[68%] max-w-[270px] sm:max-w-[310px] aspect-square rounded-full border-2 border-dashed border-emerald-400/80 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.25)]">
          {/* Cincin bagian dalam piring */}
          <div className="w-[82%] aspect-square rounded-full border border-white/30 flex items-center justify-center">
            {/* Titik pusat panduan */}
            <div className="w-3 h-3 rounded-full border-2 border-emerald-400 bg-white/20 shadow-xs" />
          </div>

          {/* Notch / registration marks pada 4 sisi lingkaran piring */}
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-2.5 bg-emerald-400 rounded-full shadow-xs" />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-2.5 bg-emerald-400 rounded-full shadow-xs" />
          <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-1.5 w-2.5 bg-emerald-400 rounded-full shadow-xs" />
          <span className="absolute -right-1 top-1/2 -translate-y-1/2 h-1.5 w-2.5 bg-emerald-400 rounded-full shadow-xs" />
        </div>
      )}

      {/* Bingkai panduan tengah: Kotak */}
      {guideShape === 'square' && (
        <div className="relative w-[74%] max-w-[300px] sm:max-w-[350px] aspect-[4/3] rounded-2xl border-2 border-dashed border-emerald-400/80 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.25)]">
          {/* Penanda sudut kotak */}
          <span className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-2xl" />
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-2xl" />
          <span className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-2xl" />
          <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-2xl" />

          {/* Area bagian dalam wadah */}
          <div className="w-[86%] h-[82%] rounded-xl border border-white/30 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full border-2 border-emerald-400 bg-white/20 shadow-xs" />
          </div>
        </div>
      )}

      {/* Badge status panduan jarak ideal */}
      <div className="absolute bottom-3.5 sm:bottom-4 inset-x-3 flex justify-center z-20 pointer-events-none">
        <div className="flex items-center gap-2 bg-black/65 backdrop-blur-md px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-emerald-500/40 shadow-lg text-center max-w-[95%]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <p className="text-[11px] sm:text-xs font-semibold text-white tracking-wide">
            {bottomText}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlateGuideOverlay;
