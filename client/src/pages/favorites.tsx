import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Clock, Users } from "lucide-react";

export default function Favorites() {
  // Mock favorite recipes data - in real app this would come from user's saved recipes
  const favoriteRecipes = [
    {
      id: 1,
      name: "Mediterranean Bowl",
      image: "/placeholder-recipe.jpg",
      cookingTime: 25,
      servings: 2,
      description: "Fresh and healthy Mediterranean-inspired bowl with quinoa, vegetables, and feta."
    },
    {
      id: 2,
      name: "Teriyaki Chicken",
      image: "/placeholder-recipe.jpg", 
      cookingTime: 30,
      servings: 4,
      description: "Tender chicken glazed with homemade teriyaki sauce served with steamed rice."
    },
    {
      id: 3,
      name: "Veggie Stir Fry",
      image: "/placeholder-recipe.jpg",
      cookingTime: 15,
      servings: 3,
      description: "Quick and colorful vegetable stir fry with ginger and soy sauce."
    }
  ];

  if (favoriteRecipes.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 pb-20">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No Favorites Yet</h2>
          <p className="text-gray-500">
            Save recipes you love to see them here!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-20">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Your Favorite Recipes</h1>
        <p className="text-gray-600">
          {favoriteRecipes.length} saved recipe{favoriteRecipes.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {favoriteRecipes.map((recipe) => (
          <Card 
            key={recipe.id} 
            className="bg-white/80 backdrop-blur-sm border-0 shadow-lg geometric-shadow hover:shadow-xl transition-all cursor-pointer"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg font-semibold text-gray-800">
                  {recipe.name}
                </CardTitle>
                <button className="text-coral-500 hover:text-coral-600 transition-colors">
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Recipe image placeholder */}
              <div className="w-full h-32 bg-gradient-to-br from-coral-100 to-coral-200 rounded-xl mb-4 flex items-center justify-center">
                <div className="text-coral-400 text-sm font-medium">Recipe Photo</div>
              </div>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {recipe.description}
              </p>
              
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{recipe.cookingTime} min</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{recipe.servings} servings</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Add more favorites suggestion */}
      <div className="mt-8 text-center">
        <Card className="bg-coral-50/50 border-coral-200 border-dashed">
          <CardContent className="py-8">
            <div className="w-12 h-12 bg-coral-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-6 h-6 text-coral-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Discover More Recipes
            </h3>
            <p className="text-gray-600 mb-4">
              Use the spinner to find new recipes and save your favorites!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}