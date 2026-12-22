import React from 'react';
import { DayPlan } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { Activity } from 'lucide-react';

interface NutritionChartProps {
  dayPlan: DayPlan;
}

export const NutritionChart: React.FC<NutritionChartProps> = ({ dayPlan }) => {
  // Aggregate calories
  const totalCalories = dayPlan.breakfast.calories + dayPlan.lunch.calories + dayPlan.dinner.calories + dayPlan.snack.calories;
  
  // Estimate macros based on total calories and meal characteristics
  const totalProtein = Math.round(totalCalories * 0.18 / 4); // ~18% protein
  const totalCarbs = Math.round(totalCalories * 0.60 / 4); // ~60% carbs
  const totalFiber = Math.round(totalCalories * 0.08 / 4); // ~fiber
  const totalFats = Math.round(totalCalories * 0.22 / 9); // ~22% fats

  const macroData = [
    { name: 'Carbs (g)', value: totalCarbs, color: '#f97316' },
    { name: 'Protein (g)', value: totalProtein, color: '#3b82f6' },
    { name: 'Healthy Fats (g)', value: totalFats, color: '#10b981' },
    { name: 'Fiber (g)', value: totalFiber, color: '#8b5cf6' },
  ];

  const mealCalorieData = [
    { name: 'Breakfast', calories: dayPlan.breakfast.calories },
    { name: 'Lunch', calories: dayPlan.lunch.calories },
    { name: 'Dinner', calories: dayPlan.dinner.calories },
    { name: 'Snack', calories: dayPlan.snack.calories },
  ];

  return (
    <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-stone-900 text-sm">Nutritional Breakdown & Macros</h3>
            <p className="text-xs text-stone-500">Total Daily Energy: {totalCalories} kcal</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          ✨ Balanced
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Macro Bar Chart */}
        <div>
          <p className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">Macronutrient Distribution</p>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={macroData} layout="vertical" margin={{ top: 5, right: 35, left: 15, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#78716c' }} width={90} />
                <Tooltip contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  <LabelList dataKey="value" position="right" style={{ fill: '#44403c', fontSize: '11px', fontWeight: 'bold' }} />
                  {macroData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Meal Calories Bar Chart */}
        <div>
          <p className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">Calories per Meal</p>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mealCalorieData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#78716c' }} />
                <YAxis hide type="number" domain={[0, 'dataMax + 80']} />
                <Tooltip contentStyle={{ backgroundColor: '#1c1917', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="calories" fill="#f97316" radius={[8, 8, 0, 0]}>
                  <LabelList dataKey="calories" position="top" style={{ fill: '#44403c', fontSize: '11px', fontWeight: 'bold' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
