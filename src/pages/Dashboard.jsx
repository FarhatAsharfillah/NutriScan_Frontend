import React from 'react';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { useDashboardData } from '../hooks/useDashboardData';
import CalorieGoalCard from '../components/dashboard/CalorieGoalCard';
import MacroGrid from '../components/dashboard/MacroGrid';
import HealthStatsSection from '../components/dashboard/HealthStatsSection';
import WeeklyOverviewCard from '../components/dashboard/WeeklyOverviewCard';
import QuickScannerCard from '../components/dashboard/QuickScannerCard';
import RecentMealsSection from '../components/dashboard/RecentMealsSection';

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN SYSTEM
   Primary:   #10B981 (Fresh Emerald)
   Secondary: #FF6B35 (Warm Coral / CTA)
   Background:#F8FAFC (Slate Tint)
   Cards:     #FFFFFF (Surface White)
   Text:      #1E293B (Deep Slate)
   Macros:    Protein (#059669), Karbohidrat (#F59E0B), Lemak (#EF4444)
───────────────────────────────────────────────────────────────────────────── */

const Dashboard = () => {
  const {
    user,
    isGuest,
    loading,
    logs,
    targetKalori,
    totalKalori,
    totalKarbo,
    totalProtein,
    totalLemak,
    pctKalori,
    remainingKalori,
    weeklyChart,
    healthStats,
  } = useDashboardData();

  return (
    <div className="w-full font-sans text-[#1E293B] py-2 md:py-4">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

        {/* KOLOM KIRI (Laptop/Desktop: 7-8/12) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">

          {/* 1. Header */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] text-slate-500 font-medium mb-0.5">Selamat datang,</p>
              <h1 className="text-[22px] font-black text-[#1E293B] tracking-tight leading-none">
                {isGuest ? 'Tamu' : (user?.nama?.split(' ')[0] || 'User')}
              </h1>
            </div>
            <Link
              to="/profile"
              className="w-11 h-11 bg-white border border-slate-200/80 rounded-full flex items-center justify-center text-[#10B981] hover:bg-emerald-50 hover:border-[#10B981]/40 transition shadow-xs"
            >
              <User size={22} strokeWidth={2.5} />
            </Link>
          </div>

          {/* Banner Informasi Mode Tamu */}
          {isGuest && (
            <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <p className="text-slate-700 text-xs font-medium leading-relaxed">
                Mode Tamu aktif: Catatan hanya tersimpan di browser ini (batas 5x pindai/hari). Buat akun agar riwayat tersimpan permanen.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition shrink-0"
              >
                Daftar Akun
              </Link>
            </div>
          )}

          {/* 2. Target Kalori Harian */}
          <CalorieGoalCard
            totalKalori={totalKalori}
            targetKalori={targetKalori}
            pctKalori={pctKalori}
            remainingKalori={remainingKalori}
          />

          {/* 3. Nutrition Grid (4 Items with Macro Design System Colors) */}
          <MacroGrid
            totalKalori={totalKalori}
            totalProtein={totalProtein}
            totalKarbo={totalKarbo}
            totalLemak={totalLemak}
          />

          {/* 4. Statistik Kesehatan */}
          <HealthStatsSection stats={healthStats} />

          {/* 5. Ringkasan Mingguan */}
          <WeeklyOverviewCard weeklyChart={weeklyChart} targetKalori={targetKalori} />

        </div>

        {/* KOLOM KANAN (Laptop/Desktop: 5-4/12) */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">

          {/* Quick AI Food Scanner CTA on Desktop */}
          <QuickScannerCard />

          {/* 6. Konsumsi Terbaru */}
          <RecentMealsSection loading={loading} logs={logs} />

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
