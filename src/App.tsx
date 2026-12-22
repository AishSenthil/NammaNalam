import React, { useState, useEffect } from 'react';
import { ProfileType, DayPlan, Meal } from './types';
import { PROFILES, MEAL_PLANS } from './data/mealPlansData';
import {
  BREAKFAST_RECIPES,
  KUZHAMBU_RECIPES,
  PORIYAL_RECIPES,
  DINNER_RECIPES,
  SNACK_RECIPES,
} from './data/masterRecipeBank';
import { Header } from './components/Header';
import { ProfileBanner } from './components/ProfileBanner';
import { DaySelector } from './components/DaySelector';
import { MealCard } from './components/MealCard';
import { RecipeModal } from './components/RecipeModal';
import { GroceryListModal } from './components/GroceryListModal';
import { FavoritesModal } from './components/FavoritesModal';
import { MealSwapModal } from './components/MealSwapModal';
import { PantryFinderModal } from './components/PantryFinderModal';
import { BatchPrepModal } from './components/BatchPrepModal';
import { DailyDigestCard } from './components/DailyDigestCard';
import { NutritionChart } from './components/NutritionChart';
import { MasterCookbookModal } from './components/MasterCookbookModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ExportPdfModal } from './components/ExportPdfModal';
import { FileDown } from 'lucide-react';

export default function App() {
  const [currentProfile, setCurrentProfile] = useState<ProfileType>('kids');
  const [selectedDay, setSelectedDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'>('Monday');
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);

  // Custom meal swaps override state: profileId -> day -> mealType -> Meal
  const [mealOverrides, setMealOverrides] = useState<Record<string, Record<string, Record<string, Meal>>>>(() => {
    try {
      const saved = localStorage.getItem('swasthya_meal_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('swasthya_meal_overrides', JSON.stringify(mealOverrides));
    } catch (e) {
      console.error(e);
    }
  }, [mealOverrides]);

  // Modals state
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [isGroceryOpen, setIsGroceryOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isPantryOpen, setIsPantryOpen] = useState(false);
  const [isPrepOpen, setIsPrepOpen] = useState(false);
  const [isCookbookOpen, setIsCookbookOpen] = useState(false);
  const [isExportPdfOpen, setIsExportPdfOpen] = useState(false);
  const [isSwapOpen, setIsSwapOpen] = useState(false);
  const [mealToSwap, setMealToSwap] = useState<Meal | null>(null);

  // Favorites state stored in localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('swasthya_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('swasthya_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.error(e);
    }
  }, [favorites]);

  const profileInfo = PROFILES.find(p => p.id === currentProfile) || PROFILES[0];
  const profileMealPlans = MEAL_PLANS[currentProfile] || MEAL_PLANS['kids'];
  const baseDayPlan = profileMealPlans.find(d => d.day === selectedDay) || profileMealPlans[0];

  const effectiveWeekPlan: DayPlan[] = profileMealPlans.map(dayPlan => ({
    day: dayPlan.day,
    breakfast: mealOverrides[currentProfile]?.[dayPlan.day]?.breakfast || dayPlan.breakfast,
    lunch: mealOverrides[currentProfile]?.[dayPlan.day]?.lunch || dayPlan.lunch,
    dinner: mealOverrides[currentProfile]?.[dayPlan.day]?.dinner || dayPlan.dinner,
    snack: mealOverrides[currentProfile]?.[dayPlan.day]?.snack || dayPlan.snack,
  }));

  // Apply any user overrides for current profile & day
  const currentDayPlan: DayPlan =
    effectiveWeekPlan.find(d => d.day === selectedDay) || effectiveWeekPlan[0];

  const handleToggleFavorite = (mealId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(mealId) ? prev.filter(id => id !== mealId) : [...prev, mealId]
    );
  };

  const handleOpenSwap = (meal: Meal, e: React.MouseEvent) => {
    e.stopPropagation();
    setMealToSwap(meal);
    setIsSwapOpen(true);
  };

  const handleApplySwap = (newMeal: Meal) => {
    if (!mealToSwap) return;
    setMealOverrides(prev => {
      const profileObj = prev[currentProfile] || {};
      const dayObj = profileObj[selectedDay] || {};
      return {
        ...prev,
        [currentProfile]: {
          ...profileObj,
          [selectedDay]: {
            ...dayObj,
            [newMeal.type]: newMeal
          }
        }
      };
    });
  };

  // Find all meals across all plans and the 100-recipe master bank for favorites lookup
  const allMealsList: Meal[] = [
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
        if (meal && !allMealsList.some(m => m.id === meal.id)) {
          allMealsList.push(meal);
        }
      });
    });
  });

  const favoriteMeals = allMealsList.filter(m => favorites.includes(m.id));

  return (
    <div className={`min-h-screen bg-stone-100 font-sans transition-all ${isPhoneFrame ? 'py-8 px-4 flex items-center justify-center bg-stone-900' : ''}`}>
      
      {/* iPhone Simulator Container or Full Width */}
      <div className={`bg-stone-50 w-full transition-all pb-[env(safe-area-inset-bottom)] ${isPhoneFrame ? 'max-w-[390px] h-[844px] rounded-[50px] border-[10px] border-stone-800 shadow-2xl overflow-y-auto relative' : 'min-h-screen'}`}>
        
        {/* iPhone Speaker Notch simulation if frame is active */}
        {isPhoneFrame && (
          <div className="sticky top-0 z-50 flex justify-center pt-2 pb-1 bg-stone-50/80 backdrop-blur-md">
            <div className="w-28 h-4 bg-stone-800 rounded-full"></div>
          </div>
        )}

        <Header
          currentProfile={currentProfile}
          onSelectProfile={setCurrentProfile}
          isPhoneFrame={isPhoneFrame}
          onTogglePhoneFrame={() => setIsPhoneFrame(!isPhoneFrame)}
          onOpenGrocery={() => setIsGroceryOpen(true)}
          onOpenFavorites={() => setIsFavoritesOpen(true)}
          onOpenPantry={() => setIsPantryOpen(true)}
          onOpenPrep={() => setIsPrepOpen(true)}
          onOpenCookbook={() => setIsCookbookOpen(true)}
          onOpenExportPdf={() => setIsExportPdfOpen(true)}
          favoritesCount={favorites.length}
        />

        <main className="max-w-4xl mx-auto px-4 py-6">
          <ProfileBanner profile={profileInfo} />

          <DailyDigestCard currentDay={selectedDay} />

          <div className="mb-4">
            <h3 className="font-bold text-stone-900 text-sm mb-3">Select Day of Week</h3>
            <DaySelector selectedDay={selectedDay} onSelectDay={setSelectedDay} />
          </div>

          {/* Nutrition Chart */}
          <NutritionChart dayPlan={currentDayPlan} />

          {/* Meals Grid */}
          <div className="space-y-4 mb-10">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-stone-900 text-base">{selectedDay}'s Therapeutic Meal Schedule</h3>
              <div className="flex items-center space-x-2.5 shrink-0">
                <span className="hidden sm:inline text-xs text-stone-500 font-medium">3 Meals + Snack</span>
                <button
                  onClick={() => setIsExportPdfOpen(true)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:border-orange-400 hover:text-orange-600 transition-colors text-xs font-semibold shadow-2xs"
                >
                  <FileDown className="w-3.5 h-3.5 text-orange-500" />
                  <span>Export 7-Day PDF</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MealCard
                meal={currentDayPlan.breakfast}
                onSelectMeal={setSelectedMeal}
                isFavorite={favorites.includes(currentDayPlan.breakfast.id)}
                onToggleFavorite={handleToggleFavorite}
                onOpenSwap={handleOpenSwap}
              />
              <MealCard
                meal={currentDayPlan.lunch}
                onSelectMeal={setSelectedMeal}
                isFavorite={favorites.includes(currentDayPlan.lunch.id)}
                onToggleFavorite={handleToggleFavorite}
                onOpenSwap={handleOpenSwap}
              />
              <MealCard
                meal={currentDayPlan.dinner}
                onSelectMeal={setSelectedMeal}
                isFavorite={favorites.includes(currentDayPlan.dinner.id)}
                onToggleFavorite={handleToggleFavorite}
                onOpenSwap={handleOpenSwap}
              />
              <MealCard
                meal={currentDayPlan.snack}
                onSelectMeal={setSelectedMeal}
                isFavorite={favorites.includes(currentDayPlan.snack.id)}
                onToggleFavorite={handleToggleFavorite}
                onOpenSwap={handleOpenSwap}
              />
            </div>
          </div>
        </main>

        {/* Modals */}
        <RecipeModal
          meal={selectedMeal}
          onClose={() => setSelectedMeal(null)}
        />

        <GroceryListModal
          currentProfile={currentProfile}
          weekPlan={effectiveWeekPlan}
          isOpen={isGroceryOpen}
          onClose={() => setIsGroceryOpen(false)}
          onOpenExportPdf={() => setIsExportPdfOpen(true)}
        />

        <FavoritesModal
          isOpen={isFavoritesOpen}
          onClose={() => setIsFavoritesOpen(false)}
          favorites={favoriteMeals}
          onSelectMeal={setSelectedMeal}
          onRemoveFavorite={handleToggleFavorite}
        />

        <MealSwapModal
          isOpen={isSwapOpen}
          onClose={() => setIsSwapOpen(false)}
          currentMeal={mealToSwap}
          currentProfile={currentProfile}
          onSwapMeal={handleApplySwap}
        />

        <PantryFinderModal
          isOpen={isPantryOpen}
          onClose={() => setIsPantryOpen(false)}
          onSelectMeal={setSelectedMeal}
        />

        <BatchPrepModal
          isOpen={isPrepOpen}
          onClose={() => setIsPrepOpen(false)}
        />

        <MasterCookbookModal
          isOpen={isCookbookOpen}
          onClose={() => setIsCookbookOpen(false)}
          onSelectMeal={setSelectedMeal}
        />

        <ExportPdfModal
          isOpen={isExportPdfOpen}
          onClose={() => setIsExportPdfOpen(false)}
          profile={profileInfo}
          weekPlan={effectiveWeekPlan}
        />

        <OfflineIndicator />

      </div>
    </div>
  );
}
