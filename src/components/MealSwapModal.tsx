import React, { useState, useEffect } from 'react';
import { Meal, ProfileType } from '../types';
import {
  BREAKFAST_RECIPES,
  KUZHAMBU_RECIPES,
  PORIYAL_RECIPES,
  DINNER_RECIPES,
  SNACK_RECIPES,
} from '../data/masterRecipeBank';
import { MEAL_PLANS } from '../data/mealPlansData';
import { X, RefreshCw, Clock, Flame, Search } from 'lucide-react';

interface MealSwapModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMeal: Meal | null;
  currentProfile: ProfileType;
  onSwapMeal: (newMeal: Meal) => void;
}

export const MealSwapModal: React.FC<MealSwapModalProps> = ({
  isOpen,
  onClose,
  currentMeal,
  onSwapMeal
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
    }
  }, [isOpen, currentMeal?.id]);

  if (!isOpen || !currentMeal) return null;

  // Gather alternatives from Master Recipe Bank based on meal type
  let masterPool: Meal[] = [];
  if (currentMeal.type === 'breakfast') {
    masterPool = [...BREAKFAST_RECIPES];
  } else if (currentMeal.type === 'lunch') {
    masterPool = [...KUZHAMBU_RECIPES, ...PORIYAL_RECIPES];
  } else if (currentMeal.type === 'dinner') {
    masterPool = [...DINNER_RECIPES];
  } else {
    masterPool = [...SNACK_RECIPES];
  }

  // Include matching-type meals from weekly plans as fallback pool (deduped by id or title)
  Object.values(MEAL_PLANS).forEach(planList => {
    planList.forEach(dayPlan => {
      const meal = (dayPlan as unknown as Record<string, Meal | undefined>)[currentMeal.type];
      if (
        meal &&
        !masterPool.some(m => m.id === meal.id || m.title.toLowerCase() === meal.title.toLowerCase())
      ) {
        masterPool.push(meal);
      }
    });
  });

  const q = searchQuery.trim().toLowerCase();
  const alternatives = masterPool
    .filter(m => m.id !== currentMeal.id)
    .filter(m =>
      q === '' ||
      m.title.toLowerCase().includes(q) ||
      (m.tamilName && m.tamilName.toLowerCase().includes(q)) ||
      m.ingredients.some(i => i.toLowerCase().includes(q))
    );

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900 capitalize">Swap {currentMeal.type}</h2>
              <p className="text-xs text-stone-500">Choose from the Master Recipe Bank ({alternatives.length} options)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="px-6 pt-4 pb-2 border-b border-stone-100 bg-white shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Filter ${currentMeal.type} alternatives...`}
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3 overflow-y-auto flex-1">

          {alternatives.length === 0 ? (
            <p className="text-xs text-stone-500 text-center py-8">No other alternatives found.</p>
          ) : (
            alternatives.map((meal) => (
              <div
                key={meal.id}
                onClick={() => {
                  onSwapMeal({ ...meal, type: currentMeal.type });
                  onClose();
                }}
                className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-orange-500 hover:bg-orange-50/20 transition-all cursor-pointer group"
              >
                <div className="min-w-0">
                  <h4 className="font-bold text-stone-900 text-sm group-hover:text-orange-600 transition-colors">
                    {meal.title}
                  </h4>
                  {meal.tamilName && <p className="text-[11px] text-stone-500">{meal.tamilName}</p>}
                  <p className="text-xs text-stone-600 mt-1 line-clamp-1">{meal.description}</p>
                  <div className="flex items-center space-x-3 text-[11px] text-stone-400 mt-1">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{meal.prepTime}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Flame className="w-3 h-3 text-orange-400" />
                      <span>{meal.calories} kcal</span>
                    </span>
                  </div>
                </div>

                <button className="px-3 py-1.5 bg-orange-500 text-white rounded-xl text-xs font-semibold shadow-sm group-hover:bg-orange-600 transition-colors shrink-0">
                  Swap
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
