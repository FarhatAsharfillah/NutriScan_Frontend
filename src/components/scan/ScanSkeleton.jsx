import React from 'react';

export const Shimmer = ({ className = '' }) => (
  <div className={`relative overflow-hidden bg-slate-200 rounded-lg ${className}`}>
    <div className="absolute inset-0 shimmer-wave" />
  </div>
);

export const ShimmerCard = () => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-5 space-y-4">
    <div className="flex items-center gap-3">
      <Shimmer className="w-10 h-10 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Shimmer className="h-4 w-3/4" />
        <Shimmer className="h-3 w-1/2" />
      </div>
    </div>
    <Shimmer className="h-2 w-full" />
    <div className="flex gap-2">
      {[1, 2, 3, 4].map((i) => <Shimmer key={i} className="flex-1 h-16 rounded-lg" />)}
    </div>
  </div>
);
