import React from 'react';

const PersonalInfoCard = ({ targetKalori, weight, height, age, onEditClick }) => {
  const items = [
    { label: 'TARGET', value: targetKalori, unit: 'KKAL' },
    { label: 'BERAT',  value: weight,       unit: 'KG' },
    { label: 'TINGGI', value: height,       unit: 'CM' },
    { label: 'UMUR',   value: age,          unit: 'THN' },
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-5 px-1">
        <h3 className="text-[16px] font-black text-[#1E293B]">Informasi Personal</h3>
        <button
          type="button"
          onClick={onEditClick}
          className="text-[#10B981] text-xs font-black uppercase tracking-wider hover:underline"
        >
          UBAH
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {items.map((item) => (
          <div
            key={item.label}
            className="bg-slate-50/80 rounded-xl p-4 text-center"
          >
            <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-1.5">
              {item.label}
            </p>
            <p className="text-xl font-bold text-slate-900">
              {item.value}
              <span className="text-[11px] font-semibold uppercase text-slate-400 ml-1">
                {item.unit}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PersonalInfoCard;
