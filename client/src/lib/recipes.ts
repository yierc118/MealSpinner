import { type Recipe } from "@shared/schema";

export const RECIPE_CATEGORIES = {
  BREAKFAST: "breakfast",
  LUNCH: "lunch",
  DINNER: "dinner",
  SNACK: "snack",
} as const;

export const COOKING_DIFFICULTIES = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
} as const;

export const formatCookingTime = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} mins`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} hr${hours > 1 ? 's' : ''}`;
  }
  return `${hours} hr${hours > 1 ? 's' : ''} ${remainingMinutes} mins`;
};

export const calculateMacroPercentages = (recipe: Recipe) => {
  const totalCalories = recipe.calories || 0;
  if (totalCalories === 0) return { protein: 0, carbs: 0, fats: 0 };
  
  const proteinCals = (recipe.protein || 0) * 4;
  const carbsCals = (recipe.carbs || 0) * 4;
  const fatsCals = (recipe.fats || 0) * 9;
  
  return {
    protein: Math.round((proteinCals / totalCalories) * 100),
    carbs: Math.round((carbsCals / totalCalories) * 100),
    fats: Math.round((fatsCals / totalCalories) * 100),
  };
};

export const getRecipeCategory = (cookingTime: number): string => {
  if (cookingTime <= 15) return "Quick";
  if (cookingTime <= 30) return "Medium";
  return "Slow";
};

export const getRecipeComplexity = (instructionCount: number): string => {
  if (instructionCount <= 5) return "Simple";
  if (instructionCount <= 10) return "Moderate";
  return "Complex";
};
