import React, { useState } from 'react';
import { Meal } from '../types';
import { MEAL_PLANS } from '../data/mealPlansData';
import {
  BREAKFAST_RECIPES,
  KUZHAMBU_RECIPES,
  PORIYAL_RECIPES,
  DINNER_RECIPES,
  SNACK_RECIPES,
} from '../data/masterRecipeBank';
import { X, Search, Sparkles, Clock, Flame } from 'lucide-react';

interface PantryFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMeal: (meal: Meal) => void;
}

export const PantryFinderModal: React.FC<PantryFinderModalProps> = ({
  isOpen,
  onClose,
  onSelectMeal
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  // Collect all unique meals from 7-day plans and the 100-recipe Master Bank
  const allMeals: Meal[] = [
    ...BREAKFAST_RECIPES,
    ...KUZHAMBU_RECIPES,
    ...PORIYAL_RECIPES,
    ...DINNER_RECIPES,
    ...SNACK_RECIPES,
  ];
  Object.values(MEAL_PLANS).forEach(planList => {
    planList.forEach(dayPlan => {
      ['breakfast', 'lunch', 'dinner', 'snack'].forEach(type => {
        const meal = (dayPlan as unknown as Record<string, Meal | undefined>)[type];
        if (meal && !allMeals.some(m => m.id === meal.id)) {
          allMeals.push(meal);
        }
      });
    });
  });

  const matchedMeals = query.trim() === '' ? [] : allMeals.filter(meal => {
    const q = query.toLowerCase();
    const matchTitle = meal.title.toLowerCase().includes(q) || (meal.tamilName && meal.tamilName.toLowerCase().includes(q));
    const matchIngredients = meal.ingredients.some(ing => ing.toLowerCase().includes(q));
    const matchTags = meal.tags.some(t => t.toLowerCase().includes(q));
    return matchTitle || matchIngredients || matchTags;
  });

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col">
        
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">Pantry & Ingredient Search</h2>
              <p className="text-xs text-stone-500">Find recipes by ingredient (e.g., moong, ragi, tomato, sorakkai)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 pt-4 pb-2 border-b border-stone-100 bg-white shrink-0">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ingredient or dish name..."
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl pl-11 pr-4 py-3 text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 flex-1 overflow-y-auto">

          {query.trim() === '' ? (
            <div className="text-center py-10 text-stone-400 space-y-2">
              <Sparkles className="w-8 h-8 mx-auto text-orange-400" />
              <p className="text-xs font-medium">Type any ingredient above to instantly search across all 7-day plans and the 100-recipe Master Bank.</p>
            </div>
          ) : matchedMeals.length === 0 ? (
            <div className="text-center py-10 text-stone-400">
              <p className="text-xs font-medium">No matching recipes found for "{query}". Try another ingredient like "Ragi", "Garlic", or "Dal".</p>
            </div>
          ) : (
            <div className="space-y-3">
              {matchedMeals.map((meal) => (
                <div
                  key={meal.id}
                  onClick={() => {
                    onClose();
                    onSelectMeal(meal);
                  }}
                  className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex items-center justify-between hover:border-orange-500 hover:bg-orange-50/20 transition-all cursor-pointer group"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                      {meal.type}
                    </span>
                    <h4 className="font-bold text-stone-900 text-sm group-hover:text-orange-600 transition-colors">
                      {meal.title}
                    </h4>
                    {meal.tamilName && <p className="text-[11px] text-stone-500">{meal.tamilName}</p>}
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

                  <button className="px-3 py-1.5 bg-orange-500 text-white rounded-xl text-xs font-semibold shadow-sm group-hover:bg-orange-600 transition-colors">
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
