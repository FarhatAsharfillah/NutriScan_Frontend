import React from 'react';

const MacroGrid = ({ totalKalori, totalProtein, totalKarbo, totalLemak }) => {
  const items = [
    {
      label: 'Kalori',
      val: Math.round(totalKalori),
      dot: 'bg-[#10B981]',
    },
    {
      label: 'Protein',
      val: `${Math.round(totalProtein)}g`,
      dot: 'bg-[#059669]',
    },
    {
      label: 'Karbo',
      val: `${Math.round(totalKarbo)}g`,
      dot: 'bg-[#F59E0B]',
    },
    {
      label: 'Lemak',
      val: `${Math.round(totalLemak)}g`,
      dot: 'bg-[#EF4444]',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {items.map((item, i) => (
        <div
          key={i}
          className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col items-center justify-center shadow-2xs transition hover:shadow-xs"
        >
          <span className="text-[17px] font-black text-[#1E293B] tracking-tight">
            {item.val}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold mt-1">
            <span className={`w-2 h-2 rounded-full ${item.dot} shrink-0`} />
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default MacroGrid;
