import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Flame, Trash2, ExternalLink } from "lucide-react";
import { type FavoriteRecipe } from "@shared/schema";
import { useFavoritesStore } from "@/lib/favorites-store";
import { useToast } from "@/hooks/use-toast";

export default function Favorites() {
  const { favorites, loadFavorites, removeFavorite, isLoading } = useFavoritesStore();
  const { toast } = useToast();

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleRemoveRecipe = async (recipeId: number) => {
    try {
      await removeFavorite(recipeId);
      toast({
        title: "Recipe removed",
        description: "Recipe has been removed from your favorites.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove recipe. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pastel-coral via-pastel-mint to-pastel-lavender p-4 sm:p-6">
      <div className="max-w-6xl mx-auto pt-6 pb-24">
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4">
            Saved Recipes
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Your collection of favorite meal inspirations ({favorites.length} recipes)
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading your saved recipes...</p>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((recipe) => (
              <Card key={recipe.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow">
                <CardContent className="p-0">
                  {/* Recipe Image */}
                  <div className="relative overflow-hidden">
                    <img
                      src={recipe.imageUrl || "/default-recipe.svg"}
                      alt={recipe.title}
                      className="w-full h-40 object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (target.src !== "/default-recipe.svg") {
                          target.src = "/default-recipe.svg";
                        }
                      }}
                    />
                    <Button
                      onClick={() => handleRemoveRecipe(recipe.recipeId)}
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2 w-8 h-8 p-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Recipe Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{recipe.title}</h3>
                    
                    {recipe.description && (
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{recipe.description}</p>
                    )}
                    
                    {/* Recipe Stats */}
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mb-3">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{recipe.cookingTime}m</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{recipe.servings}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Flame className="w-3 h-3" />
                        <span>{recipe.calories} cal</span>
                      </div>
                    </div>

                    {/* Source Button */}
                    {recipe.source && recipe.source.label && recipe.source.url && (
                      <div className="mt-2 overflow-hidden">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 h-auto py-1.5 px-2 max-w-full flex items-center justify-start overflow-hidden"
                          onClick={() => window.open(recipe.source.url, '_blank', 'noopener,noreferrer')}
                        >
                          <ExternalLink className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="truncate block">{recipe.source.label}</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center mt-12">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No saved recipes yet</h3>
            <p className="text-gray-500">Save recipes from the spinner to see them here!</p>
          </div>
        )}
      </div>
    </div>
  );
}