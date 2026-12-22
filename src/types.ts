export type ProfileType = 'kids' | 'cholesterol' | 'thyroid' | 'liver_kidney' | 'gut';

export interface ProfileInfo {
  id: ProfileType;
  name: string;
  subtitle: string;
  icon: string;
  color: string;
  badge: string;
  description: string;
  keyNutrients: string[];
  foodsToInclude: string[];
  foodsToAvoid: string[];
}

export interface Meal {
  id: string;
  title: string;
  tamilName?: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  prepTime: string;
  difficulty: 'Easy' | 'Medium' | 'Quick';
  description: string;
  ingredients: string[];
  recipe: string[];
  healthBenefit: string;
  tags: string[];
}

export interface DayPlan {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snack: Meal;
}

export type MealPlansData = Record<ProfileType, DayPlan[]>;
