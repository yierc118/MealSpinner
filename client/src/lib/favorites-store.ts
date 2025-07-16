import { create } from 'zustand';
import { type FavoriteRecipe, type Recipe } from '@shared/schema';
import { apiRequest } from './queryClient';

interface FavoritesStore {
  favorites: FavoriteRecipe[];
  isLoading: boolean;
  loadFavorites: () => Promise<void>;
  addFavorite: (recipe: Recipe) => Promise<void>;
  removeFavorite: (recipeId: number) => Promise<void>;
  isFavorite: (recipeId: number) => boolean;
}

export const useFavoritesStore = create<FavoritesStore>()((set, get) => ({
  favorites: [],
  isLoading: false,
  
  loadFavorites: async () => {
    set({ isLoading: true });
    try {
      const response = await apiRequest('GET', '/api/favorites');
      const favorites = await response.json();
      set({ favorites, isLoading: false });
    } catch (error) {
      console.error('Error loading favorites:', error);
      set({ isLoading: false });
    }
  },
  
  addFavorite: async (recipe: Recipe) => {
    try {
      const favoriteData = {
        recipeId: recipe.id,
        title: recipe.title,
        description: recipe.description || '',
        imageUrl: recipe.imageUrl || '',
        cookingTime: recipe.cookingTime || 30,
        servings: recipe.servings || 4,
        calories: recipe.calories || 0,
        protein: recipe.protein || 0,
        carbs: recipe.carbs || 0,
        fats: recipe.fats || 0,
        fiber: recipe.fiber || 0,
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || [],
        cookingTips: recipe.cookingTips || '',
        requiredIngredients: recipe.requiredIngredients || null,
        source: recipe.source || null,
      };
      
      const response = await apiRequest('POST', '/api/favorites', favoriteData);
      const newFavorite = await response.json();
      
      set(state => ({ 
        favorites: [...state.favorites, newFavorite]
      }));
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw error;
    }
  },
  
  removeFavorite: async (recipeId: number) => {
    try {
      await apiRequest('DELETE', `/api/favorites/${recipeId}`);
      
      set(state => ({
        favorites: state.favorites.filter(fav => fav.recipeId !== recipeId)
      }));
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw error;
    }
  },
  
  isFavorite: (recipeId: number) => {
    const { favorites } = get();
    return favorites.some(fav => fav.recipeId === recipeId);
  },
}));