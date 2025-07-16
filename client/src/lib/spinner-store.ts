import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { type Ingredient, type Recipe } from '@shared/schema';

interface SpinnerState {
  selectedIngredients: {
    protein: Ingredient | null;
    veggie: Ingredient | null;
    carb: Ingredient | null;
  };
  currentRecipe: Recipe | null;
  setSelectedIngredients: (ingredients: {
    protein: Ingredient | null;
    veggie: Ingredient | null;
    carb: Ingredient | null;
  }) => void;
  setCurrentRecipe: (recipe: Recipe | null) => void;
  resetSpinner: () => void;
}

const initialState = {
  selectedIngredients: {
    protein: null,
    veggie: null,
    carb: null,
  },
  currentRecipe: null,
};

export const useSpinnerStore = create<SpinnerState>()(
  subscribeWithSelector((set, get) => {
    // Load initial state from localStorage
    const loadInitialState = () => {
      if (typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem('spinner-state');
          if (stored) {
            const parsed = JSON.parse(stored);
            return {
              selectedIngredients: parsed.selectedIngredients || initialState.selectedIngredients,
              currentRecipe: parsed.currentRecipe || initialState.currentRecipe,
            };
          }
        } catch (error) {
          console.warn('Failed to load spinner state from localStorage:', error);
        }
      }
      return initialState;
    };

    const state = loadInitialState();

    return {
      ...state,
      setSelectedIngredients: (ingredients) => {
        set({ selectedIngredients: ingredients });
        // Save to localStorage
        if (typeof window !== 'undefined') {
          const currentState = get();
          localStorage.setItem('spinner-state', JSON.stringify({
            selectedIngredients: ingredients,
            currentRecipe: currentState.currentRecipe,
          }));
        }
      },
      setCurrentRecipe: (recipe) => {
        set({ currentRecipe: recipe });
        // Save to localStorage
        if (typeof window !== 'undefined') {
          const currentState = get();
          localStorage.setItem('spinner-state', JSON.stringify({
            selectedIngredients: currentState.selectedIngredients,
            currentRecipe: recipe,
          }));
        }
      },
      resetSpinner: () => {
        set(initialState);
        // Clear localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('spinner-state');
        }
      },
    };
  })
);