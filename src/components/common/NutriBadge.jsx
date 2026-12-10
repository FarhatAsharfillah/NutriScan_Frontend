import React from 'react';

const NutriBadge = ({ label, value, unit, Icon, bg, text }) => (
  <div className={`flex-1 flex flex-col items-center py-3 px-1 rounded-2xl ${bg}`}>
    <Icon size={16} className={`mb-1 ${text}`} />
    <span className={`text-sm font-bold ${text}`}>
      {Number(value).toFixed(1)}
      <span className="text-[10px] font-normal ml-0.5 opacity-70">{unit}</span>
    </span>
    <span className="text-[10px] text-gray-500 mt-0.5">{label}</span>
  </div>
);

export default NutriBadge;
