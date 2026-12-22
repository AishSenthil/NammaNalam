import React, { useState } from 'react';
import { Meal } from '../types';
import {
  BREAKFAST_RECIPES,
  KUZHAMBU_RECIPES,
  PORIYAL_RECIPES,
  DINNER_RECIPES,
  SNACK_RECIPES,
} from '../data/masterRecipeBank';
import { X, BookOpen, Search, Clock, Flame, HeartPulse } from 'lucide-react';

interface MasterCookbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMeal: (meal: Meal) => void;
}

type CookbookTab = 'all' | 'breakfast' | 'kuzhambu' | 'poriyal' | 'dinner' | 'snack';

type HealthFilterId =
  | 'all'
  | 'kids'
  | 'cholesterol'
  | 'thyroid'
  | 'liver_kidney'
  | 'gut'
  | 'protein'
  | 'millet_iron';

interface HealthFilterOption {
  id: HealthFilterId;
  label: string;
  terms: string[];
}

const HEALTH_FILTERS: HealthFilterOption[] = [
  { id: 'all', label: 'All Health Goals', terms: [] },
  {
    id: 'kids',
    label: 'Kids & Growth',
    terms: ['kids', 'growth', 'calcium', 'immunity', 'brain'],
  },
  {
    id: 'cholesterol',
    label: 'Heart & Cholesterol',
    terms: ['cholesterol', 'heart care', 'heart', 'lipid', 'hdl', 'ldl'],
  },
  {
    id: 'thyroid',
    label: 'Thyroid Balance',
    terms: ['thyroid', 'selenium', 'iodine', 'metabolism'],
  },
  {
    id: 'liver_kidney',
    label: 'Liver & Kidney',
    terms: ['liver', 'kidney', 'renal', 'hepatic', 'detox', 'cooling'],
  },
  {
    id: 'gut',
    label: 'Gut & Probiotic',
    terms: ['gut', 'probiotic', 'fermented', 'digestive', 'microbiome', 'prebiotic'],
  },
  {
    id: 'protein',
    label: 'High Protein',
    terms: ['protein', 'high protein'],
  },
  {
    id: 'millet_iron',
    label: 'Millet & Iron',
    terms: ['millet', 'iron'],
  },
];

function matchesHealthFilter(meal: Meal, filterId: HealthFilterId): boolean {
  if (filterId === 'all') return true;
  const option = HEALTH_FILTERS.find(f => f.id === filterId);
  if (!option) return true;
  const benefitWords = meal.healthBenefit.toLowerCase().split(/[^a-z]+/);
  return (
    meal.tags.some(tag =>
      option.terms.some(term => tag.toLowerCase().includes(term))
    ) || benefitWords.some(word => option.terms.includes(word))
  );
}

export const MasterCookbookModal: React.FC<MasterCookbookModalProps> = ({
  isOpen,
  onClose,
  onSelectMeal,
}) => {
  const [activeTab, setActiveTab] = useState<CookbookTab>('all');
  const [activeHealthFilter, setActiveHealthFilter] = useState<HealthFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const allRecipes: Meal[] = [
    ...BREAKFAST_RECIPES,
    ...KUZHAMBU_RECIPES,
    ...PORIYAL_RECIPES,
    ...DINNER_RECIPES,
    ...SNACK_RECIPES,
  ];

  const totalCount = allRecipes.length;

  const currentList =
    activeTab === 'all' ? allRecipes :
    activeTab === 'breakfast' ? BREAKFAST_RECIPES :
    activeTab === 'kuzhambu' ? KUZHAMBU_RECIPES :
    activeTab === 'poriyal' ? PORIYAL_RECIPES :
    activeTab === 'dinner' ? DINNER_RECIPES :
    SNACK_RECIPES;

  const q = searchQuery.trim().toLowerCase();
  const filtered = currentList.filter(m => {
    if (!matchesHealthFilter(m, activeHealthFilter)) return false;
    if (q === '') return true;
    return (
      m.title.toLowerCase().includes(q) ||
      (m.tamilName && m.tamilName.toLowerCase().includes(q)) ||
      m.description.toLowerCase().includes(q) ||
      m.healthBenefit.toLowerCase().includes(q) ||
      m.ingredients.some(ing => ing.toLowerCase().includes(q)) ||
      m.tags.some(t => t.toLowerCase().includes(q))
    );
  });

  const tabs: { id: CookbookTab; label: string; count: number }[] = [
    { id: 'all', label: '📚 All Recipes', count: totalCount },
    { id: 'breakfast', label: '🌅 Breakfast', count: BREAKFAST_RECIPES.length },
    { id: 'kuzhambu', label: '🍲 Kuzhambu', count: KUZHAMBU_RECIPES.length },
    { id: 'poriyal', label: '🥗 Poriyal & Kootu', count: PORIYAL_RECIPES.length },
    { id: 'dinner', label: '🌙 Dinner', count: DINNER_RECIPES.length },
    { id: 'snack', label: '🍵 Snacks & Drinks', count: SNACK_RECIPES.length },
  ];

  const hasActiveFilters = searchQuery.trim() !== '' || activeHealthFilter !== 'all';

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col">
        
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Tamil Nadu Master Recipe Bank</h2>
              <p className="text-xs text-stone-500">{totalCount} authentic South Indian recipes across 5 categories</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
            aria-label="Close cookbook"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div
          data-testid="cookbook-tabs"
          className="px-4 sm:px-6 py-3 bg-stone-50 border-b border-stone-200 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto scrollbar-none shrink-0"
        >
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 border ${
                activeTab === tab.id
                  ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300 hover:text-orange-600'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Search Bar & Health Category Filter Tags */}
        <div className="px-4 sm:px-6 pt-3.5 pb-3 border-b border-stone-100 bg-white shrink-0 space-y-2.5">
          <div className="relative">
            <Search className="absolute left-4 top-3 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipe, Tamil name, or ingredient..."
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl pl-11 pr-9 py-2.5 text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-2 p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/70 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            data-testid="cookbook-health-tags"
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5"
          >
            <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-stone-500 shrink-0 mr-1">
              <HeartPulse className="w-3.5 h-3.5 text-orange-500" />
              <span>Health:</span>
            </span>
            {HEALTH_FILTERS.map(filter => {
              const isSelected = activeHealthFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveHealthFilter(filter.id)}
                  aria-pressed={isSelected}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 border ${
                    isSelected
                      ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400 hover:text-stone-900'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-stone-500">
              Showing {filtered.length} of {currentList.length} recipes
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveHealthFilter('all');
                }}
                className="text-[11px] font-semibold text-orange-600 hover:text-orange-700"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Recipe List */}
        <div className="p-6 space-y-3 flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs text-stone-500">
                {searchQuery.trim() !== ''
                  ? `No recipes matched "${searchQuery}" in this category.`
                  : 'No recipes matched this health filter in this category.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveHealthFilter('all');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            filtered.map((meal) => (
              <div
                key={meal.id}
                onClick={() => {
                  onClose();
                  onSelectMeal(meal);
                }}
                className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-orange-500 hover:bg-orange-50/25 transition-all cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                      {meal.type}
                    </span>
                    {meal.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-medium text-stone-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h4 className="font-bold text-stone-900 text-sm group-hover:text-orange-600 transition-colors mt-0.5">
                    {meal.title}
                  </h4>
                  {meal.tamilName && <p className="text-[11px] text-stone-500">{meal.tamilName}</p>}
                  <p className="text-xs text-stone-600 mt-1 line-clamp-1">{meal.description}</p>
                  <div className="flex items-center space-x-3 text-[11px] text-stone-400 mt-2">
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
                  View Recipe
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
