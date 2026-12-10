import React, { useState } from 'react';
import { Heart, X, Check, Plus, ShieldAlert, Target, Info } from 'lucide-react';
import {
  ALLERGIES_LIST,
  MEDICAL_CONDITIONS_LIST,
  HEALTH_GOALS_LIST,
  CUSTOM_CONDITION_SUGGESTIONS,
} from '../../constants/profileOptions';

const PILL_GROUPS = [
  { title: 'Alergi & Intoleransi', items: ALLERGIES_LIST },
  { title: 'Kondisi Medis',        items: MEDICAL_CONDITIONS_LIST },
];

const ALL_PRESET_SET = new Set([
  ...ALLERGIES_LIST,
  ...MEDICAL_CONDITIONS_LIST,
  ...HEALTH_GOALS_LIST,
]);

const MEDICAL_SET = new Set(MEDICAL_CONDITIONS_LIST);
const GOAL_SET = new Set(HEALTH_GOALS_LIST);

const buildActiveRulesPreview = (conditions = []) => {
  const rules = [];
  const foodRestrictionTags = conditions.filter(
    (c) => !MEDICAL_SET.has(c) && !GOAL_SET.has(c)
  );

  if (foodRestrictionTags.length > 0) {
    rules.push({
      id: 'allergens',
      text: `Peringatan Pemindai Makanan aktif untuk bahan: ${foodRestrictionTags.join(', ')}`,
    });
  }
  if (conditions.includes('Diabetes')) {
    rules.push({
      id: 'diabetes',
      text: 'Peringatan aktif jika karbohidrat ≥ 20g per porsi',
    });
  }
  if (conditions.includes('Kolesterol / Rendah Lemak')) {
    rules.push({
      id: 'cholesterol',
      text: 'Peringatan aktif jika lemak ≥ 12g per porsi',
    });
  }
  if (conditions.includes('Hipertensi / Rendah Garam')) {
    rules.push({
      id: 'hypertension',
      text: 'Peringatan aktif untuk hidangan tinggi garam / sodium',
    });
  }
  if (conditions.includes('Asam Urat')) {
    rules.push({
      id: 'gout',
      text: 'Peringatan aktif untuk bahan tinggi purin (seafood, jeroan, kacang)',
    });
  }
  if (conditions.includes('Turun Berat Badan') || conditions.includes('Defisit Kalori')) {
    rules.push({
      id: 'deficit',
      text: 'Saran penyesuaian target: -300 kkal/hari dari kebutuhan harian',
    });
  }
  if (conditions.includes('Massa Otot')) {
    rules.push({
      id: 'muscle',
      text: 'Saran penyesuaian target: +300 kkal/hari & fokus asupan protein',
    });
  }
  if (conditions.includes('Jaga Pola Makan')) {
    rules.push({
      id: 'maintain',
      text: 'Fokus menjaga keseimbangan kalori & makronutrisi harian',
    });
  }

  return rules;
};

const HealthConditionsModal = ({
  isOpen,
  onClose,
  tempConditions,
  onToggleCondition,
  onAddCustomCondition,
  onSave,
}) => {
  const [customInput, setCustomInput] = useState('');

  if (!isOpen) return null;

  const customTags = tempConditions.filter((item) => !ALL_PRESET_SET.has(item));
  const availableSuggestions = CUSTOM_CONDITION_SUGGESTIONS.filter(
    (s) => !tempConditions.some((c) => c.toLowerCase() === s.toLowerCase())
  );
  const activeRules = buildActiveRulesPreview(tempConditions);

  const handleAddCustom = () => {
    const added = onAddCustomCondition?.(customInput);
    if (added) setCustomInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustom();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-md shadow-2xl border border-slate-100 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#EF4444] flex items-center justify-center">
              <Heart size={20} className="fill-current" />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#1E293B]">Kondisi Kesehatan</h3>
              <p className="text-xs text-slate-400 font-medium">Pilih alergi, kondisi medis &amp; tujuan nutrisi</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-[#1E293B] hover:bg-slate-200 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Alergi & Kondisi Medis (Multi-select Pill/Chip) */}
          {PILL_GROUPS.map((group) => (
            <div key={group.title}>
              <span className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2.5">
                {group.title}
              </span>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => {
                  const isSelected = tempConditions.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onToggleCondition(item)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${
                        isSelected
                          ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Tujuan Nutrisi (Grid 2 Kolom Genap 4 Kartu) */}
          <div>
            <span className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2.5">
              Tujuan Nutrisi
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {HEALTH_GOALS_LIST.map((goal) => {
                const isSelected = tempConditions.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => onToggleCondition(goal)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between gap-2 active:scale-[0.98] ${
                      isSelected
                        ? 'bg-emerald-50/90 text-[#059669] border-[#10B981] shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100'
                    }`}
                  >
                    <div className="space-y-1">
                      <Target
                        size={15}
                        className={isSelected ? 'text-[#10B981]' : 'text-slate-400'}
                        strokeWidth={2.4}
                      />
                      <p className="text-xs font-extrabold leading-snug">{goal}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#10B981] border-[#10B981] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input Kondisi / Alergi Bebas (Custom Tag) + Quick Chips */}
          <div>
            <span className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2">
              Alergi / Kondisi Lainnya (Kustom)
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Misal: Ayam, Pedas, Santan..."
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={handleAddCustom}
                disabled={!customInput.trim()}
                className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-extrabold flex items-center gap-1 transition active:scale-95 shrink-0"
              >
                <Plus size={14} strokeWidth={3} />
                Tambah
              </button>
            </div>

            {availableSuggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[10px] font-bold text-slate-400 mr-0.5">Saran cepat:</span>
                {availableSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onAddCustomCondition?.(item)}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#10B981] border border-slate-200/80 hover:border-emerald-200 text-[11px] font-bold transition active:scale-95"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            )}

            {customTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {customTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#10B981] border border-emerald-200 text-xs font-bold"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => onToggleCondition(tag)}
                      aria-label={`Hapus ${tag}`}
                      className="w-4 h-4 rounded-full hover:bg-emerald-200/70 flex items-center justify-center text-emerald-700 transition"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Kotak Live Preview: Aturan Aktif Akun Kamu */}
          <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Info size={14} className="text-[#10B981] shrink-0" />
              <span className="text-xs font-black text-[#1E293B]">Aturan Aktif Akun Kamu</span>
            </div>
            {activeRules.length === 0 ? (
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                Belum ada aturan aktif. Pilih alergi, kondisi medis, atau tujuan nutrisi untuk mengaktifkan peringatan cerdas saat memindai makanan.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {activeRules.map((rule) => (
                  <li key={rule.id} className="flex items-start gap-2 text-[11px] text-slate-600 font-semibold leading-snug">
                    <ShieldAlert size={13} className="text-[#10B981] shrink-0 mt-0.5" />
                    <span>{rule.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition active:scale-95 text-sm"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onSave}
              className="flex-1 py-3.5 bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-200/50 transition active:scale-95 text-sm flex items-center justify-center gap-2"
            >
              <Check size={16} strokeWidth={2.5} />
              Simpan Kondisi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthConditionsModal;
