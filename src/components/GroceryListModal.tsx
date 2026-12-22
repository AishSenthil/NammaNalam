import React, { useState } from 'react';
import { DayPlan, ProfileType } from '../types';
import { MEAL_PLANS } from '../data/mealPlansData';
import { extractUniqueGroceryItems } from '../utils/exportMealPlanPdf';
import { X, ShoppingBag, CheckSquare, Square, Sparkles, FileDown } from 'lucide-react';

interface GroceryListModalProps {
  currentProfile: ProfileType;
  weekPlan?: DayPlan[];
  isOpen: boolean;
  onClose: () => void;
  onOpenExportPdf?: () => void;
}

export const GroceryListModal: React.FC<GroceryListModalProps> = ({
  currentProfile,
  weekPlan: customWeekPlan,
  isOpen,
  onClose,
  onOpenExportPdf
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const weekPlan = customWeekPlan || MEAL_PLANS[currentProfile];
  const uniqueItems = extractUniqueGroceryItems(weekPlan);

  const toggleItem = (item: string) => {
    setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
        
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between z-10">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">Weekly Grocery List</h2>
              <p className="text-xs text-stone-500">Aggregated ingredients for 7 days</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close grocery list"
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 text-xs text-orange-950 flex items-start space-x-2">
            <Sparkles className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
            <span>Tap items to check them off as you shop in your local South Indian market or grocery store.</span>
          </div>

          <div className="space-y-2">
            {uniqueItems.map((item, idx) => {
              const isChecked = checkedItems[item] || false;
              return (
                <div
                  key={idx}
                  onClick={() => toggleItem(item)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isChecked
                      ? 'bg-stone-100 border-stone-200 text-stone-400 line-through'
                      : 'bg-stone-50 border-stone-200 text-stone-800 hover:border-orange-300'
                  }`}
                >
                  <span className="text-xs font-medium">{item}</span>
                  {isChecked ? (
                    <CheckSquare className="w-4 h-4 text-orange-500 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-stone-300 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {onOpenExportPdf && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenExportPdf();
              }}
              className="w-full py-3 rounded-2xl bg-stone-900 text-white hover:bg-stone-800 transition-colors text-xs font-semibold flex items-center justify-center space-x-2 shadow-sm"
            >
              <FileDown className="w-4 h-4 text-orange-400" />
              <span>Export Weekly Plan & Grocery List as PDF</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
