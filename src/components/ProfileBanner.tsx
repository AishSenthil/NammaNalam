import React from 'react';
import { ProfileInfo } from '../types';
import { Sparkles } from 'lucide-react';

interface ProfileBannerProps {
  profile: ProfileInfo;
}

export const ProfileBanner: React.FC<ProfileBannerProps> = ({ profile }) => {
  return (
    <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl mb-6 relative overflow-hidden">
      {/* Decorative glow */}
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-semibold mb-2 border border-orange-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{profile.badge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{profile.name}</h2>
          <p className="text-stone-300 text-xs sm:text-sm mt-1 max-w-2xl">{profile.description}</p>
        </div>

        {/* Key Nutrients Badges */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
          {profile.keyNutrients.map((nutrient, idx) => (
            <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-stone-200 border border-white/10 font-medium">
              ✨ {nutrient}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
