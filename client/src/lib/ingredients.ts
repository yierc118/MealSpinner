import { type Ingredient } from "@shared/schema";

export const INGREDIENT_CATEGORIES = {
  PROTEIN: "protein",
  VEGGIE: "veggie",
  CARB: "carb",
} as const;

export const NUTRIENT_COLORS = {
  iron: "bg-red-400",
  b12: "bg-orange-400",
  protein: "bg-red-400",
  niacin: "bg-yellow-400",
  omega3: "bg-blue-400",
  choline: "bg-purple-400",
  fiber: "bg-gray-400",
  vitaminC: "bg-green-400",
  folate: "bg-yellow-400",
  vitaminK: "bg-green-400",
  betaCarotene: "bg-orange-400",
  lycopene: "bg-red-400",
  hydration: "bg-blue-400",
  potassium: "bg-gray-400",
  energy: "bg-amber-400",
  manganese: "bg-brown-400",
  antioxidants: "bg-purple-400",
  // New nutrient colors
  "lean protein": "bg-red-300",
  phosphorus: "bg-slate-400",
  "plant protein": "bg-green-500",
  calcium: "bg-white",
  zinc: "bg-gray-500",
  selenium: "bg-yellow-500",
  "vitamin C": "bg-green-400",
  "vitamin D": "bg-yellow-600",
  "vitamin K": "bg-green-400",
  "low calorie": "bg-blue-200",
  "vitamin A": "bg-orange-500",
  "beta-carotene": "bg-orange-400",
  "glucomannan fiber": "bg-gray-300",
  "b vitamins": "bg-yellow-400",
  carbs: "bg-amber-300",
} as const;

export const getNutrientColor = (nutrient: string): string => {
  return NUTRIENT_COLORS[nutrient as keyof typeof NUTRIENT_COLORS] || "bg-gray-400";
};

export const getCategoryColor = (category: string): string => {
  const colors = {
    protein: "bg-red-50 border-red-200",
    veggie: "bg-green-50 border-green-200",
    carb: "bg-yellow-50 border-yellow-200",
  };
  return colors[category as keyof typeof colors] || "bg-gray-50 border-gray-200";
};

export const getRandomIngredient = (ingredients: Ingredient[], category: string): Ingredient | null => {
  const categoryIngredients = ingredients.filter(i => i.category === category);
  if (categoryIngredients.length === 0) return null;
  
  const randomIndex = Math.floor(Math.random() * categoryIngredients.length);
  return categoryIngredients[randomIndex];
};
