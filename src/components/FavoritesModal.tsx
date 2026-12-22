import React from 'react';
import { Meal } from '../types';
import { X, BookmarkCheck, Clock, Flame, Trash2 } from 'lucide-react';

interface FavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: Meal[];
  onSelectMeal: (meal: Meal) => void;
  onRemoveFavorite: (mealId: string, e: React.MouseEvent) => void;
}

export const FavoritesModal: React.FC<FavoritesModalProps> = ({
  isOpen,
  onClose,
  favorites,
  onSelectMeal,
  onRemoveFavorite
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
        
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between z-10">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <BookmarkCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">Saved Recipes</h2>
              <p className="text-xs text-stone-500">{favorites.length} recipes bookmarked</p>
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
        <div className="p-6 space-y-3">
          {favorites.length === 0 ? (
            <div className="text-center py-12 text-stone-400 space-y-2">
              <BookmarkCheck className="w-12 h-12 mx-auto stroke-1" />
              <p className="text-xs font-medium">No saved recipes yet. Click the bookmark icon on any meal card to save it here!</p>
            </div>
          ) : (
            favorites.map((meal) => (
              <div
                key={meal.id}
                onClick={() => {
                  onClose();
                  onSelectMeal(meal);
                }}
                className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex items-center justify-between hover:border-orange-300 transition-all cursor-pointer group"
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

                <button
                  onClick={(e) => onRemoveFavorite(meal.id, e)}
                  className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Remove from saved"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
