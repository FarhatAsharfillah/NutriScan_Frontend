import React from 'react';
import { Plus } from 'lucide-react';

const RecommendedMealsSection = ({
  meals = [],
  loading = false,
  addingMealId = null,
  error = '',
  hasHealthConditions = false,
  onAddMeal,
}) => (
  <div>
    <h2 className="text-[13px] font-black mb-3 px-1 text-[#1E293B]">Rekomendasi Menu</h2>
    {hasHealthConditions && (
      <p className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-[11px] font-medium">
        Menu telah disesuaikan dengan kondisi kesehatan dan alergi kamu.
      </p>
    )}
    {error && (
      <div className="mb-3 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
        {error}
      </div>
    )}
    {loading ? (
      <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">
        Memuat rekomendasi menu...
      </div>
    ) : meals.length === 0 ? (
      <div className="bg-white p-6 rounded-xl text-center text-slate-400 text-sm shadow-xs border border-slate-100">
        Belum ada rekomendasi menu tersedia.
      </div>
    ) : (
      <div className="flex flex-col gap-3">
        {meals.map((meal) => {
          const isAdding = addingMealId === meal.id;
          return (
            <div key={meal.id} className="bg-white p-4 px-5 rounded-xl shadow-xs border border-slate-100 flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-bold text-[#1E293B] mb-0.5">{meal.nama_makanan}</p>
                <p className="text-[11px] text-slate-500 font-semibold mb-2">{meal.subtitle}</p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-semibold">{meal.tag}</span>
                  <span className={`${meal.badgeClass} text-[9px] font-extrabold px-2 py-1 rounded-full uppercase tracking-wider`}>
                    {meal.badge}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(addingMealId)}
                onClick={() => onAddMeal?.(meal)}
                className="bg-[#FF6B35] text-white text-[11px] font-extrabold px-4 py-2.5 rounded-lg hover:bg-[#e85b27] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-xs active:scale-95 flex items-center gap-1 shrink-0"
              >
                {isAdding ? (
                  'Menyimpan...'
                ) : (
                  <>
                    <Plus size={13} strokeWidth={3} /> Tambah
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

export default RecommendedMealsSection;
