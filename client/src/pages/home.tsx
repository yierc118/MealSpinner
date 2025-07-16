import { useMemo, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SlotMachine from "@/components/slot-machine";
import RecipeCard from "@/components/recipe-card";
import { Card, CardContent } from "@/components/ui/card";
import { type Ingredient, type Recipe, type UserProfile } from "@shared/schema";
import { useIngredientStore } from "@/lib/ingredient-store";
import { useSpinnerStore } from "@/lib/spinner-store";

export default function Home() {
  // Get state from persistent spinner store
  const { 
    selectedIngredients, 
    currentRecipe, 
    setSelectedIngredients, 
    setCurrentRecipe 
  } = useSpinnerStore();

  // Get user-added ingredients from store
  const { ingredients: userIngredients } = useIngredientStore();

  // Fetch default ingredients from server
  const { data: defaultIngredients } = useQuery<Ingredient[]>({
    queryKey: ["/api/ingredients"],
  });

  // Fetch user profile for dietary filtering
  const { data: userProfile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  // Combine and filter ingredients based on user preferences
  const allIngredients = useMemo(() => {
    if (!defaultIngredients) return userIngredients;
    
    // Combine default and user ingredients
    const combined = [...defaultIngredients, ...userIngredients];
    
    // Remove duplicates based on name (case-insensitive)
    const uniqueIngredients = combined.filter((ingredient, index) => {
      return combined.findIndex(i => 
        i.name.toLowerCase().trim() === ingredient.name.toLowerCase().trim() && 
        i.category === ingredient.category
      ) === index;
    });
    
    // Filter based on dietary restrictions
    if (!userProfile?.dietaryRestrictions || userProfile.dietaryRestrictions.length === 0) {
      return uniqueIngredients;
    }
    
    return uniqueIngredients.filter(ingredient => {
      // Apply dietary restriction filters
      const restrictions = userProfile.dietaryRestrictions || [];
      
      // Vegan filtering
      if (restrictions.includes("Vegan")) {
        const nonVeganIngredients = ["chicken", "salmon", "beef", "eggs", "white fish", "prawn", "scallop", "lamb", "greek yogurt", "cottage cheese"];
        if (nonVeganIngredients.some(nonVegan => ingredient.name.toLowerCase().includes(nonVegan))) {
          return false;
        }
      }
      
      // Vegetarian filtering
      if (restrictions.includes("Vegetarian")) {
        const nonVegetarianIngredients = ["chicken", "salmon", "beef", "white fish", "prawn", "scallop", "lamb"];
        if (nonVegetarianIngredients.some(nonVeg => ingredient.name.toLowerCase().includes(nonVeg))) {
          return false;
        }
      }
      
      // Dairy-Free filtering
      if (restrictions.includes("Dairy-Free")) {
        const dairyIngredients = ["greek yogurt", "cottage cheese", "cheese"];
        if (dairyIngredients.some(dairy => ingredient.name.toLowerCase().includes(dairy))) {
          return false;
        }
      }
      
      // Gluten-Free filtering
      if (restrictions.includes("Gluten-Free")) {
        const glutenIngredients = ["whole wheat pasta", "bread", "wheat"];
        if (glutenIngredients.some(gluten => ingredient.name.toLowerCase().includes(gluten))) {
          return false;
        }
      }
      
      return true;
    });
  }, [defaultIngredients, userIngredients, userProfile]);

  // Add shuffle counter to force new recipes when shuffling
  const [shuffleCount, setShuffleCount] = useState(0);

  const { data: recipes, isLoading: recipesLoading, refetch: refetchRecipes } = useQuery<Recipe[]>({
    queryKey: [
      "/api/recipes/search", 
      selectedIngredients.protein?.name, 
      selectedIngredients.veggie?.name, 
      selectedIngredients.carb?.name,
      userProfile?.nutritionStyle,
      userProfile?.dietaryRestrictions,
      shuffleCount // Add shuffle counter to force refetch
    ],
    enabled: !!(selectedIngredients.protein && selectedIngredients.veggie && selectedIngredients.carb),
    queryFn: async () => {
      const params = new URLSearchParams({
        protein: selectedIngredients.protein!.name,
        veggie: selectedIngredients.veggie!.name,
        carb: selectedIngredients.carb!.name,
      });
      
      if (userProfile?.nutritionStyle) {
        params.append('nutritionStyle', userProfile.nutritionStyle);
      }
      
      if (userProfile?.dietaryRestrictions) {
        userProfile.dietaryRestrictions.forEach(restriction => {
          params.append('dietaryRestrictions', restriction);
        });
      }
      
      // Add shuffle seed to get different results
      if (shuffleCount > 0) {
        params.append('shuffle', shuffleCount.toString());
      }
      
      const response = await fetch(`/api/recipes/search?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch recipes');
      }
      return response.json();
    }
  });

  // Update current recipe when recipes data changes
  useEffect(() => {
    if (recipes && recipes.length > 0) {
      setCurrentRecipe(recipes[0]);
    }
  }, [recipes, setCurrentRecipe]);

  // Reset current recipe when ingredients change (new spin)
  useEffect(() => {
    setCurrentRecipe(null);
  }, [selectedIngredients.protein?.name, selectedIngredients.veggie?.name, selectedIngredients.carb?.name, setCurrentRecipe]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-20">
      {/* Hero Section */}
      <section className="relative mb-12 text-center py-8">
        <div className="relative">
          {/* Floating geometric shapes */}
          <div className="absolute top-4 left-8 w-6 h-6 bg-pastel-mint rounded transform rotate-45 floating-element opacity-60"></div>
          <div className="absolute top-16 right-12 w-4 h-4 bg-pastel-sky rounded-full floating-element opacity-60"></div>
          <div className="absolute bottom-8 left-16 w-5 h-5 bg-pastel-peach rounded transform rotate-12 floating-element opacity-60"></div>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4 bg-gradient-to-r from-coral-500 to-coral-600 bg-clip-text text-transparent">
            Discover Your Perfect Meal
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
            Spin the wheels to create delicious and nutritious meal combinations tailored to your dietary preferences
          </p>
        </div>
      </section>

      {/* Slot Machine Section */}
      <section className="mb-8">
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow isometric-card">
          <CardContent className="p-6 sm:p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Meal Spinner</h3>
              <p className="text-gray-600">Mix and match ingredients for your perfect meal</p>
              
              {/* Ingredient Stats */}
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                <div className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-600">
                  {allIngredients.length} total ingredients
                </div>
                {defaultIngredients && userIngredients.length > 0 && (
                  <div className="text-xs bg-coral-100 px-3 py-1 rounded-full text-coral-700">
                    {userIngredients.length} custom added
                  </div>
                )}
                {userProfile?.dietaryRestrictions && userProfile.dietaryRestrictions.length > 0 && (
                  <div className="text-xs bg-green-100 px-3 py-1 rounded-full text-green-700">
                    {userProfile.dietaryRestrictions.join(", ")} filtered
                  </div>
                )}
              </div>
            </div>
            
            <SlotMachine
              ingredients={allIngredients}
              onSelectionChange={setSelectedIngredients}
              selectedIngredients={selectedIngredients}
            />
          </CardContent>
        </Card>
      </section>

      {/* Recipe Section */}
      {(currentRecipe || recipesLoading) && (
        <section>
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow isometric-card">
            <CardContent className="p-6 sm:p-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  {recipesLoading ? "AI Chef Assistant" : "Recipe Suggestion"}
                </h3>
                <p className="text-gray-600">
                  {recipesLoading 
                    ? "Gemini AI is finding the perfect recipe for your combination..." 
                    : "Based on your current combination"
                  }
                </p>
              </div>
              
              {recipesLoading ? (
                <div className="max-w-2xl mx-auto">
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-coral-500 mb-4"></div>
                    <p className="text-gray-600 text-sm">Searching for authentic recipes...</p>
                  </div>
                </div>
              ) : (
                currentRecipe && (
                  <RecipeCard 
                    recipe={currentRecipe}
                    isLoading={false}
                    onShuffle={() => {
                      setCurrentRecipe(null);
                      setShuffleCount(prev => prev + 1);
                    }}
                  />
                )
              )}
            </CardContent>
          </Card>
        </section>
      )}

      {/* Empty State - Only show when not loading and no recipe */}
      {!currentRecipe && !recipesLoading && selectedIngredients.protein && selectedIngredients.veggie && selectedIngredients.carb && (
        <section>
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">👨‍🍳</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">The AI chef is stumped — try spinning again!</h3>
              <p className="text-gray-600">Sometimes even the best chefs need a fresh perspective on ingredients!</p>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
