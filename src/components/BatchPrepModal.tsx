import React from 'react';
import { X, Clock, Sparkles, CheckCircle2 } from 'lucide-react';

interface BatchPrepModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BatchPrepModal: React.FC<BatchPrepModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const prepSteps = [
    {
      title: 'Weekend Lentil & Dal Pre-Soaking',
      time: '15 mins on Sunday',
      details: 'Soak toor dal, moong dal, and black chickpeas in bulk. Store soaked & drained portions in fridge containers for quick weekday sambar and kootu.'
    },
    {
      title: 'Batch Spice Powders & Podi',
      time: '20 mins',
      details: 'Dry roast and grind traditional Ellu Podi (Sesame powder), Rasam powder, and Pepper-Jeera powder. Store in airtight glass jars for instant tempering.'
    },
    {
      title: 'Idli / Dosa Batter Fermentation',
      time: 'Night before',
      details: 'Grind idli/dosa batter on Friday evening so it is fresh and fermented perfectly for weekend breakfasts and quick weekday dinners.'
    },
    {
      title: 'Veggies & Coconut Prep',
      time: '25 mins twice a week',
      details: 'Chop and clean sturdy vegetables like bottle gourd (sorakkai), ash gourd, and beans. Grate fresh coconut and freeze in small portions.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
        
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between z-10">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">Meal Prep & Batch Cooking</h2>
              <p className="text-xs text-stone-500">Save 5+ hours every week with smart kitchen prep</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 text-xs text-orange-950 flex items-start space-x-2">
            <Sparkles className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
            <span>Curated Tamil Nadu kitchen hacks for busy working parents and families to keep healthy meals ready in minutes.</span>
          </div>

          <div className="space-y-3">
            {prepSteps.map((step, idx) => (
              <div key={idx} className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-stone-900 text-sm flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-orange-500" />
                    <span>{step.title}</span>
                  </h4>
                  <span className="text-[11px] font-semibold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
                    {step.time}
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed pl-6">{step.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
