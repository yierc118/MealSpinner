import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type Ingredient } from '@shared/schema';

// Default ingredients that come with the app
const defaultIngredients: Ingredient[] = [
  // Proteins
  { id: 1, name: "Chicken", category: "protein", emoji: "🐔", nutrients: ["protein", "b12", "niacin"] },
  { id: 2, name: "Salmon", category: "protein", emoji: "🐟", nutrients: ["protein", "omega3", "b12"] },
  { id: 3, name: "Tofu", category: "protein", emoji: "🥢", nutrients: ["protein", "iron", "calcium"] },
  { id: 4, name: "Eggs", category: "protein", emoji: "🥚", nutrients: ["protein", "choline", "b12"] },
  { id: 5, name: "Greek Yogurt", category: "protein", emoji: "🥛", nutrients: ["protein", "calcium", "probiotics"] },
  { id: 6, name: "Lentils", category: "protein", emoji: "🌱", nutrients: ["protein", "fiber", "folate"] },
  { id: 7, name: "Beef", category: "protein", emoji: "🥩", nutrients: ["protein", "iron", "b12"] },
  { id: 8, name: "Tuna", category: "protein", emoji: "🐟", nutrients: ["protein", "omega3", "selenium"] },
  { id: 9, name: "Cottage Cheese", category: "protein", emoji: "🧀", nutrients: ["protein", "calcium", "b12"] },
  { id: 10, name: "White Fish", category: "protein", emoji: "🐠", nutrients: ["protein", "selenium", "phosphorus"] },

  // Vegetables
  { id: 11, name: "Broccoli", category: "veggie", emoji: "🥦", nutrients: ["vitaminC", "fiber", "folate"] },
  { id: 12, name: "Spinach", category: "veggie", emoji: "🥬", nutrients: ["iron", "vitaminK", "folate"] },
  { id: 13, name: "Bell Peppers", category: "veggie", emoji: "🫑", nutrients: ["vitaminC", "betaCarotene", "fiber"] },
  { id: 14, name: "Tomatoes", category: "veggie", emoji: "🍅", nutrients: ["lycopene", "vitaminC", "potassium"] },
  { id: 15, name: "Cucumber", category: "veggie", emoji: "🥒", nutrients: ["hydration", "vitaminK", "potassium"] },
  { id: 16, name: "Carrots", category: "veggie", emoji: "🥕", nutrients: ["betaCarotene", "fiber", "potassium"] },
  { id: 17, name: "Mushrooms", category: "veggie", emoji: "🍄", nutrients: ["b12", "selenium", "potassium"] },
  { id: 18, name: "Zucchini", category: "veggie", emoji: "🥒", nutrients: ["fiber", "potassium", "manganese"] },
  { id: 19, name: "Kale", category: "veggie", emoji: "🥬", nutrients: ["vitaminK", "vitaminC", "antioxidants"] },

  // Carbs
  { id: 20, name: "Brown Rice", category: "carb", emoji: "🍚", nutrients: ["energy", "fiber", "manganese"] },
  { id: 21, name: "Quinoa", category: "carb", emoji: "🌾", nutrients: ["protein", "fiber", "iron"] },
  { id: 22, name: "Sweet Potato", category: "carb", emoji: "🍠", nutrients: ["betaCarotene", "fiber", "potassium"] },
  { id: 23, name: "Oats", category: "carb", emoji: "🌾", nutrients: ["fiber", "protein", "manganese"] },
  { id: 24, name: "Whole Wheat Pasta", category: "carb", emoji: "🍝", nutrients: ["energy", "fiber", "selenium"] },
  { id: 25, name: "Banana", category: "carb", emoji: "🍌", nutrients: ["potassium", "energy", "b6"] },
  { id: 26, name: "Potato", category: "carb", emoji: "🥔", nutrients: ["potassium", "vitaminC", "energy"] },
  { id: 27, name: "Apple", category: "carb", emoji: "🍎", nutrients: ["fiber", "antioxidants", "energy"] },
  { id: 28, name: "Berries", category: "carb", emoji: "🫐", nutrients: ["antioxidants", "fiber", "vitaminC"] },
  { id: 29, name: "Pumpkin", category: "carb", emoji: "🎃", nutrients: ["betaCarotene", "fiber", "potassium"] },
  { id: 30, name: "Buckwheat", category: "carb", emoji: "🌾", nutrients: ["protein", "fiber", "magnesium"] },
];

interface IngredientStore {
  ingredients: Ingredient[];
  nextId: number;
  addIngredient: (name: string, category: string) => void;
  removeIngredient: (id: number) => void;
  getIngredientsByCategory: (category: string) => Ingredient[];
  resetToDefaults: () => void;
}

export const useIngredientStore = create<IngredientStore>()(
  persist(
    (set, get) => ({
      ingredients: defaultIngredients,
      nextId: 31, // Start after the default ingredients

      addIngredient: (name: string, category: string) => {
        const { nextId } = get();
        
        // Generate a simple emoji based on category
        const categoryEmojis = {
          protein: ['🥩', '🐔', '🐟', '🥚', '🌱'][Math.floor(Math.random() * 5)],
          veggie: ['🥬', '🥦', '🥕', '🍅', '🫑'][Math.floor(Math.random() * 5)],
          carb: ['🍚', '🍞', '🥔', '🍌', '🌾'][Math.floor(Math.random() * 5)],
        };

        const newIngredient: Ingredient = {
          id: nextId,
          name: name.trim(),
          category: category as "protein" | "veggie" | "carb",
          emoji: categoryEmojis[category as keyof typeof categoryEmojis] || '🍽️',
          nutrients: [], // User-added ingredients start with empty nutrients
        };

        set((state) => ({
          ingredients: [...state.ingredients, newIngredient],
          nextId: nextId + 1,
        }));
      },

      removeIngredient: (id: number) => {
        set((state) => ({
          ingredients: state.ingredients.filter((ingredient) => ingredient.id !== id),
        }));
      },

      getIngredientsByCategory: (category: string) => {
        return get().ingredients.filter((ingredient) => ingredient.category === category);
      },

      resetToDefaults: () => {
        set({
          ingredients: defaultIngredients,
          nextId: 31,
        });
      },
    }),
    {
      name: 'ingredient-store',
    }
  )
);