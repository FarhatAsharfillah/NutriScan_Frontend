import React from 'react';
import { HelpCircle, X, ChevronDown, Mail } from 'lucide-react';
import { HELP_FAQS } from '../../constants/profileOptions';

const HelpCenterModal = ({
  isOpen,
  onClose,
  openFaqIndex,
  setOpenFaqIndex,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-xl p-6 md:p-8 w-full max-w-md shadow-2xl border border-slate-100 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#10B981] flex items-center justify-center">
              <HelpCircle size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#1E293B]">Pusat Bantuan</h3>
              <p className="text-xs text-slate-400 font-medium">FAQ & Kontak Tim NutriScan</p>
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

        {/* Accordion List FAQ */}
        <div className="space-y-3 mb-6">
          {HELP_FAQS.map((faq, idx) => {
            const isOpenItem = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-100 bg-slate-50 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpenItem ? null : idx)}
                  className="w-full p-4 flex items-center justify-between text-left font-extrabold text-xs text-[#1E293B]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-400 transform transition-transform duration-200 ${isOpenItem ? 'rotate-180 text-[#10B981]' : ''}`}
                  />
                </button>
                {isOpenItem && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-500 leading-relaxed font-medium border-t border-slate-200/50 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact Support CTA (Warm Coral #FF6B35) */}
        <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-100 text-center space-y-3">
          <div>
            <p className="text-xs font-black text-[#1E293B]">Masih butuh bantuan lain?</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Tim nutrisi & teknis kami siap membantumu</p>
          </div>
          <a
            href="mailto:support@nutriscan.id?subject=Bantuan%20Aplikasi%20NutriScan"
            className="w-full py-3 bg-[#FF6B35] hover:bg-[#e85b27] text-white font-extrabold rounded-xl shadow-xs transition active:scale-95 text-xs flex items-center justify-center gap-2"
          >
            <Mail size={16} /> Hubungi Tim Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default HelpCenterModal;
