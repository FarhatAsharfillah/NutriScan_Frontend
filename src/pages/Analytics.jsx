import React from 'react';
import { TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDailyLogs } from '../hooks/useDailyLogs';
import AnalyticsBody from '../components/history/AnalyticsBody';

const Analytics = () => {
  const { user } = useAuth();
  const { weeklyChart, summaryStats, periodInfo } = useDailyLogs('Minggu Ini');
  const targetKalori = Number(user?.target_kalori) || 2000;

  return (
    <div className="w-full font-sans text-[#1E293B] py-2 md:py-4">
      <div className="max-w-2xl mx-auto">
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
  );
};

export default Analytics;
