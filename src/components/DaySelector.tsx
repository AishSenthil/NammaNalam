import React from 'react';

interface DaySelectorProps {
  selectedDay: string;
  onSelectDay: (day: any) => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export const DaySelector: React.FC<DaySelectorProps> = ({ selectedDay, onSelectDay }) => {
  return (
    <div className="flex space-x-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
      {DAYS.map(day => {
        const isSelected = day === selectedDay;
        return (
          <button
            key={day}
            onClick={() => onSelectDay(day)}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              isSelected
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            {day}
          </button>
        );
      })}
    </div>
  );
};
