import { create } from 'zustand';
import { type Ingredient } from '@shared/schema';
import { apiRequest } from './queryClient';

interface IngredientStore {
  ingredients: Ingredient[];
  isLoading: boolean;
  addIngredient: (name: string, category: string) => Promise<void>;
  removeIngredient: (id: number) => void;
  getIngredientsByCategory: (category: string) => Ingredient[];
  loadIngredients: () => Promise<void>;
  resetToDefaults: () => void;
}

export const useIngredientStore = create<IngredientStore>()((set, get) => ({
  ingredients: [],
  isLoading: false,
  
  loadIngredients: async () => {
    set({ isLoading: true });
    try {
      const response = await apiRequest('GET', '/api/ingredients');
      const ingredients = await response.json();
      set({ ingredients, isLoading: false });
    } catch (error) {
      console.error('Error loading ingredients:', error);
      set({ isLoading: false });
    }
  },
  
  addIngredient: async (name: string, category: string) => {
    const trimmedName = name.trim();
    
    // Check if ingredient already exists
    const existingIngredients = get().ingredients;
    const exists = existingIngredients.some(ing => 
      ing.name.toLowerCase() === trimmedName.toLowerCase() && ing.category === category
    );
    
    if (exists) {
      throw new Error(`${trimmedName} already exists in ${category === 'veggie' ? 'vegetables' : category}`);
    }

    try {
      // Generate AI data for the ingredient
      const aiResponse = await apiRequest('POST', '/api/generate-ingredient', { name: trimmedName, category });
      const aiData = await aiResponse.json();
      
      // Create ingredient with AI data in database
      const ingredientResponse = await apiRequest('POST', '/api/ingredients', {
        name: trimmedName,
        category,
        emoji: aiData.emoji || '🥬',
        nutrients: aiData.nutrients || [],
        calories: aiData.calories || 0,
        protein: aiData.protein || 0,
        carbs: aiData.carbs || 0,
        fats: aiData.fats || 0,
      });
      const newIngredient = await ingredientResponse.json();

      set(state => ({ 
        ingredients: [...state.ingredients, newIngredient]
      }));
    } catch (error) {
      console.error('Error adding ingredient:', error);
      throw error;
    }
  },

  removeIngredient: (id: number) => {
    set(state => ({
      ingredients: state.ingredients.filter(ingredient => ingredient.id !== id)
    }));
  },

  getIngredientsByCategory: (category: string) => {
    const { ingredients } = get();
    return ingredients.filter(ingredient => ingredient.category === category);
  },

  resetToDefaults: async () => {
    // For database version, we reload from database instead of resetting
    await get().loadIngredients();
  },
}));