import React from 'react';
import { Meal } from '../types';
import { Clock, Flame, Bookmark, RefreshCw } from 'lucide-react';

interface MealCardProps {
  meal: Meal;
  onSelectMeal: (meal: Meal) => void;
  isFavorite: boolean;
  onToggleFavorite: (mealId: string, e: React.MouseEvent) => void;
  onOpenSwap: (meal: Meal, e: React.MouseEvent) => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  onSelectMeal,
  isFavorite,
  onToggleFavorite,
  onOpenSwap
}) => {
  const typeIcons = {
    breakfast: '🌅 Breakfast',
    lunch: '☀️ Lunch',
    dinner: '🌙 Dinner',
    snack: '🍵 Snack'
  };

  const difficultyColors = {
    Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    Quick: 'bg-blue-50 text-blue-700 border-blue-200'
  };

  return (
    <div 
      onClick={() => onSelectMeal(meal)}
      className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between relative overflow-hidden"
    >
      {/* Top Tag & Actions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            {typeIcons[meal.type]}
          </span>
          <div className="flex items-center space-x-1.5">
            <button
              onClick={(e) => onOpenSwap(meal, e)}
              className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              title="Swap this meal"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => onToggleFavorite(meal.id, e)}
              className={`p-2 rounded-xl transition-colors ${
                isFavorite 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-stone-100 text-stone-400 hover:text-stone-700'
              }`}
              title="Save to favorites"
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-stone-900 text-base sm:text-lg group-hover:text-orange-600 transition-colors">
          {meal.title}
        </h3>
        {meal.tamilName && (
          <p className="text-xs font-medium text-stone-500 mt-0.5">{meal.tamilName}</p>
        )}
        <p className="text-xs text-stone-600 mt-2 line-clamp-2 leading-relaxed">
          {meal.description}
        </p>
      </div>

      {/* Footer Info & Health Benefit */}
      <div className="mt-4 pt-3 border-t border-stone-100">
        <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              <span>{meal.prepTime}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>{meal.calories} kcal</span>
            </span>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${difficultyColors[meal.difficulty]}`}>
            {meal.difficulty}
          </span>
        </div>

        <div className="bg-orange-50/60 rounded-xl px-3 py-2 text-[11px] text-orange-900 font-medium">
          💡 {meal.healthBenefit}
        </div>
      </div>
    </div>
  );
};
