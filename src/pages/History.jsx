import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, BarChart2, TrendingUp } from 'lucide-react';
import { HISTORY_TABS } from '../constants/historySamples';
import { useAuth } from '../context/AuthContext';
import { useDailyLogs } from '../hooks/useDailyLogs';
import AnalyticsBody from '../components/history/AnalyticsBody';
import AnalyticsModal from '../components/history/AnalyticsModal';
import HistorySummaryCard from '../components/history/HistorySummaryCard';
import MealLogList from '../components/history/MealLogList';
import PeriodNavigator from '../components/history/PeriodNavigator';

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN SYSTEM
   Primary:   #10B981 (Fresh Emerald)
   Secondary: #FF6B35 (Warm Coral / CTA)
   Background:#F8FAFC (Slate Tint)
   Cards:     #FFFFFF (Surface White)
   Text:      #1E293B (Deep Slate)
   Macros:    Protein (#059669), Karbohidrat (#F59E0B), Lemak (#EF4444)
───────────────────────────────────────────────────────────────────────────── */

const History = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('Minggu Ini');
  const [periodOffset, setPeriodOffset] = useState(0);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);
  const { loading, logs, weeklyChart, periodInfo, deleteLog, summaryStats } = useDailyLogs(activeTab, periodOffset);
  const targetKalori = Number(user?.target_kalori) || 2000;

  const openAnalytics  = useCallback(() => setIsAnalyticsModalOpen(true),  []);
  const closeAnalytics = useCallback(() => setIsAnalyticsModalOpen(false), []);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    setPeriodOffset(0);
  }, []);

  const handlePrevPeriod  = useCallback(() => setPeriodOffset((prev) => prev - 1), []);
  const handleNextPeriod  = useCallback(() => setPeriodOffset((prev) => Math.min(0, prev + 1)), []);
  const handleResetPeriod = useCallback(() => setPeriodOffset(0), []);

  return (
    <div className="w-full font-sans text-[#1E293B] py-2 md:py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* ── Kolom Kiri: Riwayat Makanan (Laptop: 7/12) ── */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col gap-6">

          {/* 1. Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-white border border-slate-200/80 rounded-full flex items-center justify-center text-[#10B981] hover:bg-emerald-50 transition shadow-xs"
              >
                <ChevronLeft size={20} />
              </button>
              <div>
                <h1 className="text-xl font-black text-[#1E293B] tracking-tight">Riwayat Makanan</h1>
                <p className="text-xs text-slate-400 font-medium hidden sm:block">Pantau daftar konsumsi harian dan kalori kamu</p>
              </div>
            </div>

            {/* ── Analytics button (Tampil HANYA di Layar Mobile) ── */}
            <button
              id="btn-open-analytics"
              onClick={openAnalytics}
              className="lg:hidden w-10 h-10 bg-white border border-slate-200/80 rounded-full flex items-center justify-center text-[#10B981] hover:bg-emerald-50 hover:border-emerald-300 hover:scale-105 active:scale-95 transition-all shadow-xs"
              aria-label="Buka analitik nutrisi"
              title="Analitik & Tren Nutrisi"
            >
              <BarChart2 size={20} />
            </button>
          </div>

          {/* 2. Filter Tabs */}
          <div className="flex justify-between gap-3 mt-1">
            {HISTORY_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`flex-1 py-3 text-[13px] font-bold rounded-xl transition-all ${
                  activeTab === tab
                    ? 'bg-[#10B981] text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-emerald-50/50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* 2b. Navigasi Periode */}
          <PeriodNavigator
            label={periodInfo.label}
            offset={periodOffset}
            shortResetLabel={periodInfo.shortResetLabel}
            onPrev={handlePrevPeriod}
            onNext={handleNextPeriod}
            onReset={handleResetPeriod}
          />

          {/* 3. Summary Card */}
          <HistorySummaryCard
            onOpenAnalytics={openAnalytics}
            activeTab={activeTab}
            periodLabel={periodInfo.summaryTitle}
            stats={summaryStats}
          />

          {/* 4 & 5. Date Header + Meal Log Cards */}
          <MealLogList
            loading={loading}
            logs={logs}
            todayLabel={periodInfo.label}
            activeTab={activeTab}
            onDeleteLog={deleteLog}
          />
        </div>

        {/* ── Kolom Kanan: Analitik & Tren Nutrisi (Hadir Langsung di Laptop/Desktop) ── */}
        <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col gap-6 sticky top-24">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200/80">
            <div className="flex items-center pb-4 border-b border-slate-100 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <TrendingUp size={20} className="text-[#10B981]" strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-[16px] font-black text-[#1E293B] leading-none">Analitik &amp; Tren Nutrisi</h2>
                  <p className="text-[11px] text-slate-400 font-semibold mt-1">{periodInfo.analyticsSubtitle}</p>
                </div>
              </div>
            </div>

            <AnalyticsBody
              weeklyChart={weeklyChart}
              summaryStats={summaryStats}
              targetKalori={targetKalori}
              periodInfo={periodInfo}
            />
          </div>
        </div>

      </div>

      {/* Analytics Modal (tetap aktif untuk layar mobile) */}
      <AnalyticsModal
        isOpen={isAnalyticsModalOpen}
        onClose={closeAnalytics}
        weeklyChart={weeklyChart}
        summaryStats={summaryStats}
        targetKalori={targetKalori}
        subtitle={periodInfo.analyticsSubtitle}
        periodInfo={periodInfo}
      />
    </div>
  );
};

export default History;
