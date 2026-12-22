import React from 'react';
import { Meal } from '../types';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';

interface RecipeModalProps {
  meal: Meal | null;
  onClose: () => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  meal,
  onClose
}) => {
  if (!meal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
        
        {/* Modal Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between z-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
              {meal.type} Recipe
            </span>
            <h2 className="text-xl font-bold text-stone-900">{meal.title}</h2>
            {meal.tamilName && <p className="text-xs text-stone-500">{meal.tamilName}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200 text-center">
            <div>
              <p className="text-[11px] text-stone-400 font-medium uppercase">Prep Time</p>
              <p className="text-sm font-bold text-stone-800 mt-0.5">{meal.prepTime}</p>
            </div>
            <div className="border-x border-stone-200">
              <p className="text-[11px] text-stone-400 font-medium uppercase">Calories</p>
              <p className="text-sm font-bold text-stone-800 mt-0.5">{meal.calories} kcal</p>
            </div>
            <div>
              <p className="text-[11px] text-stone-400 font-medium uppercase">Difficulty</p>
              <p className="text-sm font-bold text-stone-800 mt-0.5">{meal.difficulty}</p>
            </div>
          </div>

          {/* Health Benefit Banner */}
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
            <h4 className="font-semibold text-orange-900 text-xs flex items-center space-x-1.5 mb-1">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Health & Therapeutic Benefit</span>
            </h4>
            <p className="text-xs text-orange-950 leading-relaxed">{meal.healthBenefit}</p>
          </div>

          {/* Ingredients */}
          <div>
            <h3 className="font-bold text-stone-900 text-sm mb-3 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              <span>Ingredients Needed</span>
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {meal.ingredients.map((ing, idx) => (
                <li key={idx} className="flex items-center space-x-2 bg-stone-50 px-3 py-2 rounded-xl text-xs text-stone-700 border border-stone-100">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Step-by-Step Recipe */}
          <div>
            <h3 className="font-bold text-stone-900 text-sm mb-3 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              <span>Step-by-Step Preparation</span>
            </h3>
            <ol className="space-y-3">
              {meal.recipe.map((step, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-xs text-stone-700 bg-stone-50 p-3.5 rounded-2xl border border-stone-100">
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

        </div>
      </div>
    </div>
  );
};
