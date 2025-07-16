import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type Ingredient } from '@shared/schema';

// Default ingredients that come with the app
const defaultIngredients: Ingredient[] = [
  // Proteins
  { id: 1, name: "Chicken", category: "protein", emoji: "🐔", nutrients: ["protein", "b12", "niacin"], calories: 165, protein: 31, carbs: 0, fats: 4 },
  { id: 2, name: "Salmon", category: "protein", emoji: "🐟", nutrients: ["protein", "omega3", "b12"], calories: 208, protein: 20, carbs: 0, fats: 13 },
  { id: 3, name: "Tofu", category: "protein", emoji: "🥢", nutrients: ["protein", "iron", "calcium"], calories: 76, protein: 8, carbs: 2, fats: 5 },
  { id: 4, name: "Eggs", category: "protein", emoji: "🥚", nutrients: ["protein", "choline", "b12"], calories: 155, protein: 13, carbs: 1, fats: 11 },
  { id: 5, name: "Greek Yogurt", category: "protein", emoji: "🥛", nutrients: ["protein", "calcium", "probiotics"], calories: 59, protein: 10, carbs: 4, fats: 0 },
  { id: 6, name: "Lentils", category: "protein", emoji: "🌱", nutrients: ["protein", "fiber", "folate"], calories: 116, protein: 9, carbs: 20, fats: 0 },
  { id: 7, name: "Beef", category: "protein", emoji: "🥩", nutrients: ["protein", "iron", "b12"], calories: 250, protein: 26, carbs: 0, fats: 15 },
  { id: 8, name: "Tuna", category: "protein", emoji: "🐟", nutrients: ["protein", "omega3", "selenium"], calories: 144, protein: 30, carbs: 0, fats: 1 },
  { id: 9, name: "Cottage Cheese", category: "protein", emoji: "🧀", nutrients: ["protein", "calcium", "b12"], calories: 98, protein: 11, carbs: 4, fats: 4 },
  { id: 10, name: "White Fish", category: "protein", emoji: "🐠", nutrients: ["protein", "selenium", "phosphorus"], calories: 82, protein: 18, carbs: 0, fats: 1 },

  // Vegetables
  { id: 11, name: "Broccoli", category: "veggie", emoji: "🥦", nutrients: ["vitaminC", "fiber", "folate"], calories: 34, protein: 3, carbs: 7, fats: 0 },
  { id: 12, name: "Spinach", category: "veggie", emoji: "🥬", nutrients: ["iron", "vitaminK", "folate"], calories: 23, protein: 3, carbs: 4, fats: 0 },
  { id: 13, name: "Bell Peppers", category: "veggie", emoji: "🫑", nutrients: ["vitaminC", "betaCarotene", "fiber"], calories: 31, protein: 1, carbs: 7, fats: 0 },
  { id: 14, name: "Tomatoes", category: "veggie", emoji: "🍅", nutrients: ["lycopene", "vitaminC", "potassium"], calories: 18, protein: 1, carbs: 4, fats: 0 },
  { id: 15, name: "Cucumber", category: "veggie", emoji: "🥒", nutrients: ["hydration", "vitaminK", "potassium"], calories: 16, protein: 1, carbs: 4, fats: 0 },
  { id: 16, name: "Carrots", category: "veggie", emoji: "🥕", nutrients: ["betaCarotene", "fiber", "potassium"], calories: 41, protein: 1, carbs: 10, fats: 0 },
  { id: 17, name: "Mushrooms", category: "veggie", emoji: "🍄", nutrients: ["b12", "selenium", "potassium"], calories: 22, protein: 3, carbs: 3, fats: 0 },
  { id: 18, name: "Zucchini", category: "veggie", emoji: "🥒", nutrients: ["fiber", "potassium", "manganese"], calories: 17, protein: 1, carbs: 3, fats: 0 },
  { id: 19, name: "Kale", category: "veggie", emoji: "🥬", nutrients: ["vitaminK", "vitaminC", "antioxidants"], calories: 49, protein: 4, carbs: 9, fats: 1 },

  // Carbs
  { id: 20, name: "Brown Rice", category: "carb", emoji: "🍚", nutrients: ["energy", "fiber", "manganese"], calories: 111, protein: 3, carbs: 23, fats: 1 },
  { id: 21, name: "Quinoa", category: "carb", emoji: "🌾", nutrients: ["protein", "fiber", "iron"], calories: 120, protein: 4, carbs: 22, fats: 2 },
  { id: 22, name: "Sweet Potato", category: "carb", emoji: "🍠", nutrients: ["betaCarotene", "fiber", "potassium"], calories: 86, protein: 2, carbs: 20, fats: 0 },
  { id: 23, name: "Oats", category: "carb", emoji: "🌾", nutrients: ["fiber", "protein", "manganese"], calories: 389, protein: 17, carbs: 66, fats: 7 },
  { id: 24, name: "Whole Wheat Pasta", category: "carb", emoji: "🍝", nutrients: ["energy", "fiber", "selenium"], calories: 124, protein: 5, carbs: 25, fats: 1 },
  { id: 25, name: "Banana", category: "carb", emoji: "🍌", nutrients: ["potassium", "energy", "b6"], calories: 89, protein: 1, carbs: 23, fats: 0 },
  { id: 26, name: "Potato", category: "carb", emoji: "🥔", nutrients: ["potassium", "vitaminC", "energy"], calories: 77, protein: 2, carbs: 17, fats: 0 },
  { id: 27, name: "Apple", category: "carb", emoji: "🍎", nutrients: ["fiber", "antioxidants", "energy"], calories: 52, protein: 0, carbs: 14, fats: 0 },
  { id: 28, name: "Berries", category: "carb", emoji: "🫐", nutrients: ["antioxidants", "fiber", "vitaminC"], calories: 57, protein: 1, carbs: 14, fats: 0 },
  { id: 29, name: "Pumpkin", category: "carb", emoji: "🎃", nutrients: ["betaCarotene", "fiber", "potassium"], calories: 26, protein: 1, carbs: 7, fats: 0 },
  { id: 30, name: "Buckwheat", category: "carb", emoji: "🌾", nutrients: ["protein", "fiber", "magnesium"], calories: 343, protein: 13, carbs: 72, fats: 3 },
];

interface IngredientStore {
  ingredients: Ingredient[];
  nextId: number;
  addIngredient: (name: string, category: string, defaultIngredients?: Ingredient[]) => Promise<void>;
  removeIngredient: (id: number) => void;
  getIngredientsByCategory: (category: string) => Ingredient[];
  resetToDefaults: () => void;
}

export const useIngredientStore = create<IngredientStore>()(
  persist(
    (set, get) => ({
      ingredients: defaultIngredients,
      nextId: 31, // Start after the default ingredients

      addIngredient: async (name: string, category: string, defaultIngredients: Ingredient[] = []) => {
        const { nextId, ingredients: userIngredients } = get();
        const trimmedName = name.trim();
        
        // Check for duplicates in both user ingredients and default ingredients
        const allExisting = [...userIngredients, ...defaultIngredients];
        const isDuplicate = allExisting.some(ingredient => 
          ingredient.name.toLowerCase() === trimmedName.toLowerCase() && 
          ingredient.category === category
        );
        
        if (isDuplicate) {
          throw new Error(`${trimmedName} already exists in ${category === 'veggie' ? 'vegetables' : category}`);
        }
        
        try {
          // Call OpenAI API to generate ingredient data
          const response = await fetch('/api/generate-ingredient', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name: trimmedName, category }),
          });

          if (!response.ok) {
            throw new Error(`API call failed: ${response.status}`);
          }

          const generatedData = await response.json();

          const newIngredient: Ingredient = {
            id: nextId,
            name: name.trim(),
            category: category as "protein" | "veggie" | "carb",
            emoji: generatedData.emoji || '🍽️',
            nutrients: generatedData.nutrients || [],
            calories: generatedData.calories || 0,
            protein: generatedData.protein || 0,
            carbs: generatedData.carbs || 0,
            fats: generatedData.fats || 0,
          };

          set((state) => ({
            ingredients: [...state.ingredients, newIngredient],
            nextId: nextId + 1,
          }));
        } catch (error) {
          // Fallback to simple ingredient if OpenAI API fails
          console.warn('Failed to generate ingredient data with AI, using fallback:', error);
          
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
            nutrients: [],
            calories: 0,
            protein: 0,
            carbs: 0,
            fats: 0,
          };

          set((state) => ({
            ingredients: [...state.ingredients, newIngredient],
            nextId: nextId + 1,
          }));
          
          // Re-throw error to inform the UI
          throw error;
        }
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