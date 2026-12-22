import React from 'react';
import { ProfileType } from '../types';
import { PROFILES } from '../data/mealPlansData';
import { 
  Sparkles, 
  ShoppingBag, 
  BookmarkCheck, 
  Smartphone, 
  Maximize2,
  Search,
  Clock,
  BookOpen,
  FileDown
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { Capacitor } from '@capacitor/core';

interface HeaderProps {
  currentProfile: ProfileType;
  onSelectProfile: (profile: ProfileType) => void;
  isPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
  onOpenGrocery: () => void;
  onOpenFavorites: () => void;
  onOpenPantry: () => void;
  onOpenPrep: () => void;
  onOpenCookbook: () => void;
  onOpenExportPdf: () => void;
  favoritesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  onSelectProfile,
  isPhoneFrame,
  onTogglePhoneFrame,
  onOpenGrocery,
  onOpenFavorites,
  onOpenPantry,
  onOpenPrep,
  onOpenCookbook,
  onOpenExportPdf,
  favoritesCount
}) => {
  const isNative = Capacitor.isNativePlatform();

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-white/90 backdrop-blur-md border-b border-stone-200 shadow-xs">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        
        {/* App Branding */}
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-stone-900 text-base sm:text-lg tracking-tight truncate">நம்ம நலம்</h1>
            <p className="hidden sm:block text-xs text-stone-500 font-medium truncate">South Indian Therapeutic & Family Meal Planner</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          
          {/* PWA Install Button (Android & iOS) */}
          <PWAInstallButton />

          {/* Master Cookbook / Recipe Bank */}
          <button
            onClick={onOpenCookbook}
            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors"
            title="Master Recipe Bank (100 Recipes)"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Batch Prep Guide */}
          <button
            onClick={onOpenPrep}
            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors"
            title="Meal Prep & Batch Cooking Guide"
          >
            <Clock className="w-4 h-4" />
          </button>

          {/* Pantry Search */}
          <button
            onClick={onOpenPantry}
            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors"
            title="Search Ingredients in Pantry"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Export Weekly PDF */}
          <button
            onClick={onOpenExportPdf}
            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors"
            title="Export 7-Day Plan to PDF"
            aria-label="Export 7-Day Plan to PDF"
          >
            <FileDown className="w-4 h-4" />
          </button>

          {/* Grocery List */}
          <button
            onClick={onOpenGrocery}
            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors relative"
            title="Weekly Grocery List"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>

          {/* Favorites */}
          <button
            onClick={onOpenFavorites}
            className="p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors relative"
            title="Saved Recipes"
          >
            <BookmarkCheck className="w-4 h-4" />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {favoritesCount}
              </span>
            )}
          </button>

          {/* Phone Frame Toggle (Web desktop preview only) */}
          {!isNative && (
            <button
              onClick={onTogglePhoneFrame}
              className="hidden md:flex p-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors"
              title={isPhoneFrame ? "Switch to Full View" : "Simulate iPhone View"}
            >
              {isPhoneFrame ? <Maximize2 className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
            </button>
          )}
        </div>

      </div>

      {/* Profile Bar Selector */}
      <div className="bg-stone-50 border-t border-stone-200 px-4 py-2">
        <div className="max-w-4xl mx-auto flex items-center justify-between overflow-x-auto space-x-2 scrollbar-none">
          <div className="flex space-x-2 shrink-0">
            {PROFILES.map(profile => {
              const isActive = profile.id === currentProfile;
              return (
                <button
                  key={profile.id}
                  onClick={() => onSelectProfile(profile.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                  }`}
                >
                  <span>{profile.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
