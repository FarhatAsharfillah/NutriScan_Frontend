import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * SplashScreen Component for NutriScan
 * Matches wireframe: Clean, centered, 4-pointed star sparkle, typography,
 * staggered 3-dot bounce loader, and 2.5s auto-redirect to Dashboard.
 */
const SplashScreen = ({ onFinish }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) {
        onFinish();
      } else {
        navigate('/');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate, onFinish]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-6 text-center select-none animate-in fade-in duration-500">
      
      {/* ─── Centered Brand Content ─── */}
      <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
        
        {/* Monogram Logo N */}
        <div className="w-16 h-16 bg-emerald-600 rounded-xl flex items-center justify-center font-bold text-white text-3xl tracking-tight shadow-sm mb-2">
          N
        </div>

        {/* Title & Subtitle */}
        <h1 className="text-2xl font-extrabold text-slate-900 mt-4 mb-1 tracking-tight">
          NutriScan
        </h1>
        <p className="text-sm text-slate-500 font-medium tracking-normal">
          Catatan Nutrisi &amp; Pemindai Makanan
        </p>

        {/* ─── 3 Animated Loading Dots (Staggered Bounce) ─── */}
        <div 
          className="flex items-center justify-center gap-2 mt-8" 
          aria-label="Memuat aplikasi..."
          role="status"
        >
          <span 
            className="w-2.5 h-2.5 rounded-full bg-slate-400 animate-bounce"
            style={{ animationDelay: '0s', animationDuration: '0.9s' }} 
          />
          <span 
            className="w-2.5 h-2.5 rounded-full bg-slate-400 animate-bounce" 
            style={{ animationDelay: '0.2s', animationDuration: '0.9s' }} 
          />
          <span 
            className="w-2.5 h-2.5 rounded-full bg-slate-400 animate-bounce" 
            style={{ animationDelay: '0.4s', animationDuration: '0.9s' }} 
          />
        </div>

      </div>

    </div>
  );
};

export default SplashScreen;
