import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface DailyDigestCardProps {
  currentDay: string;
}

const UNIQUE_DAY_TIPS: Record<string, string> = {
  Monday: 'Start your week with warm jeera water and mineral-rich ragi malt to kickstart sustained energy and skeletal bone health.',
  Tuesday: 'Include fresh curry leaves and drumstick leaves (murungai keerai) in your lunch to boost natural iron, zinc, and cellular defense.',
  Wednesday: 'Embrace soluble fiber from oats, matta rice, and fenugreek (vendhayam) to support cardiovascular health and lower LDL.',
  Thursday: 'Sip on soothing black pepper and garlic (poondu) rasam to strengthen respiratory immunity and ease digestion.',
  Friday: 'Incorporate probiotic buttermilk (neer mor) and fresh raw shallots (sambar vengayam) to nourish your colon microbiome.',
  Saturday: 'Enjoy traditional overnight-fermented rice (pazhaya soru) for a natural boost of Vitamin B12 and probiotic gut diversity.',
  Sunday: 'Wind down your weekend with hydrating bottle gourd (sorakkai) and ash gourd (poosanai) to give your liver and kidneys a soothing reset.'
};

export const DailyDigestCard: React.FC<DailyDigestCardProps> = ({ currentDay }) => {
  const isMorning = new Date().getHours() < 14;
  const tip = UNIQUE_DAY_TIPS[currentDay] || 'Chew your food mindfully to activate digestive enzymes and nourish your microbiome.';

  return (
    <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-3xl p-5 shadow-lg mb-6 relative overflow-hidden">
      <div className="absolute right-0 bottom-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold mb-2 backdrop-blur-sm">
            {isMorning ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isMorning ? 'Morning Wellness Digest' : 'Evening Recovery Digest'}</span>
          </div>
          <h3 className="text-lg font-bold">Today's Focus: {currentDay} Care</h3>
          <p className="text-xs text-orange-100 mt-1 max-w-xl">
            {isMorning 
              ? `Your curated ${currentDay} schedule is optimized for balanced nutrition across breakfast, traditional kuzhambu lunch, and dinner.`
              : 'Wind down with an early light dinner, keeping hydration steady with elaneer or soothing rasam.'}
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20 text-xs shrink-0 w-full sm:w-auto">
          <p className="font-semibold mb-1 text-orange-100">{currentDay}'s Unique Tip:</p>
          <p className="italic text-white max-w-xs">"{tip}"</p>
        </div>
      </div>
    </div>
  );
};
