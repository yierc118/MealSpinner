import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SlotMachine from "@/components/slot-machine";
import RecipeCard from "@/components/recipe-card";
import { Card, CardContent } from "@/components/ui/card";
import { type Ingredient, type Recipe } from "@shared/schema";

export default function Home() {
  const [selectedIngredients, setSelectedIngredients] = useState<{
    protein: Ingredient | null;
    veggie: Ingredient | null;
    carb: Ingredient | null;
  }>({
    protein: null,
    veggie: null,
    carb: null,
  });

  const { data: ingredients, isLoading: ingredientsLoading } = useQuery<Ingredient[]>({
    queryKey: ["/api/ingredients"],
  });

  const { data: recipes, isLoading: recipesLoading } = useQuery<Recipe[]>({
    queryKey: ["/api/recipes/search", selectedIngredients.protein?.name, selectedIngredients.veggie?.name, selectedIngredients.carb?.name],
    enabled: !!(selectedIngredients.protein && selectedIngredients.veggie && selectedIngredients.carb),
  });

  const currentRecipe = recipes && recipes.length > 0 ? recipes[0] : null;

  if (ingredientsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral-500"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 pb-20">
      {/* Hero Section */}
      <section className="relative mb-8 text-center py-6">
        <div className="relative">
          {/* Floating geometric shapes */}
          <div className="absolute top-2 left-4 w-4 h-4 bg-pastel-mint rounded transform rotate-45 floating-element opacity-60"></div>
          <div className="absolute top-8 right-6 w-3 h-3 bg-pastel-sky rounded-full floating-element opacity-60"></div>
          <div className="absolute bottom-4 left-8 w-4 h-4 bg-pastel-peach rounded transform rotate-12 floating-element opacity-60"></div>
          
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 bg-gradient-to-r from-coral-500 to-coral-600 bg-clip-text text-transparent">
            Discover Your Perfect Meal
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed px-2">
            Spin the wheels to create delicious and nutritious meal combinations tailored to your dietary preferences
          </p>
        </div>
      </section>

      {/* Slot Machine Section */}
      <section className="mb-6">
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow isometric-card">
          <CardContent className="p-6 sm:p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Meal Spinner</h3>
              <p className="text-gray-600">Mix and match ingredients for your perfect meal</p>
            </div>
            
            <SlotMachine
              ingredients={ingredients || []}
              onSelectionChange={setSelectedIngredients}
              selectedIngredients={selectedIngredients}
            />
          </CardContent>
        </Card>
      </section>

      {/* Recipe Section */}
      {currentRecipe && (
        <section>
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow isometric-card">
            <CardContent className="p-6 sm:p-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Recipe Suggestion</h3>
                <p className="text-gray-600">Based on your current combination</p>
              </div>
              
              <RecipeCard 
                recipe={currentRecipe}
                isLoading={recipesLoading}
                onShuffle={() => {
                  // TODO: Implement recipe shuffling
                }}
              />
            </CardContent>
          </Card>
        </section>
      )}

      {/* Empty State */}
      {!currentRecipe && selectedIngredients.protein && selectedIngredients.veggie && selectedIngredients.carb && (
        <section>
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No recipes found</h3>
              <p className="text-gray-600">Try different ingredient combinations to discover new recipes!</p>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
