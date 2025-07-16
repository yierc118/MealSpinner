import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Heart, RotateCcw, Clock, Users, Flame, Lightbulb, ChevronDown, ChevronUp, Star, ExternalLink } from "lucide-react";
import { type Recipe } from "@shared/schema";
import { useFavoritesStore } from "@/lib/favorites-store";
import { useToast } from "@/hooks/use-toast";

interface RecipeCardProps {
  recipe: Recipe;
  isLoading?: boolean;
  onShuffle?: () => void;
}

export default function RecipeCard({ recipe, isLoading, onShuffle }: RecipeCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [ingredientsExpanded, setIngredientsExpanded] = useState(false);
  const [instructionsExpanded, setInstructionsExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const { addFavorite, removeFavorite, isFavorite, loadFavorites } = useFavoritesStore();
  const { toast } = useToast();

  // Load favorites when component mounts or recipe changes
  useEffect(() => {
    loadFavorites();
  }, [loadFavorites, recipe.id]);

  const handleSaveRecipe = async () => {
    if (!recipe || isSaving) return;
    
    setIsSaving(true);
    try {
      const isCurrentlyFavorite = isFavorite(recipe.id);
      
      if (isCurrentlyFavorite) {
        await removeFavorite(recipe.id);
        toast({
          title: "Removed from favorites",
          description: "Recipe has been removed from your favorites.",
        });
      } else {
        await addFavorite(recipe);
        toast({
          title: "Saved to favorites!",
          description: "Recipe has been added to your favorites.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update favorites. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Skeleton className="w-full h-48 sm:h-64 rounded-xl mb-6" />
        <div className="text-center mb-6">
          <Skeleton className="h-8 w-3/4 mx-auto mb-2" />
          <Skeleton className="h-4 w-1/2 mx-auto" />
        </div>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      {/* Recipe Image */}
      <div className="relative overflow-hidden rounded-xl mb-6 geometric-shadow">
        {!imageLoaded && (
          <Skeleton className="absolute inset-0 w-full h-48 sm:h-64" />
        )}
        <img
          src={recipe.imageUrl || "/default-recipe.svg"}
          alt={recipe.title}
          className={`w-full h-48 sm:h-64 object-cover transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            // If the recipe image fails, use the default SVG
            if (target.src !== "/default-recipe.svg") {
              target.src = "/default-recipe.svg";
            }
            setImageLoaded(true);
          }}
        />
      </div>

      {/* Recipe Header */}
      <div className="text-center mb-6">
        <h4 className="text-2xl font-bold text-gray-800 mb-3">{recipe.title}</h4>
        {recipe.description && (
          <p className="text-gray-600 mb-3 text-sm leading-relaxed">{recipe.description}</p>
        )}
        <div className="flex justify-center items-center space-x-6 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.cookingTime} mins</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4" />
            <span>{recipe.servings} servings</span>
          </div>
          <div className="flex items-center space-x-1">
            <Flame className="w-4 h-4" />
            <span>{recipe.calories} cal</span>
          </div>
        </div>
        {recipe.source && recipe.source.label && recipe.source.url && (
          <div className="mt-3 flex justify-center">
            <Button
              variant="outline"
              size="sm"
              className="text-xs bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 h-auto py-1.5 px-3 max-w-xs truncate"
              onClick={() => window.open(recipe.source.url, '_blank', 'noopener,noreferrer')}
            >
              <ExternalLink className="w-3 h-3 mr-1 flex-shrink-0" />
              <span className="truncate">{recipe.source.label}</span>
            </Button>
          </div>
        )}
      </div>

      {/* Nutrition Highlights */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-3 text-center">
            <div className="text-red-600 font-bold text-lg">{recipe.protein}g</div>
            <div className="text-xs text-gray-600">Protein</div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-3 text-center">
            <div className="text-blue-600 font-bold text-lg">{recipe.fiber}g</div>
            <div className="text-xs text-gray-600">Fiber</div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-3 text-center">
            <div className="text-yellow-600 font-bold text-lg">{recipe.carbs}g</div>
            <div className="text-xs text-gray-600">Carbs</div>
          </CardContent>
        </Card>
      </div>

      {/* Ingredients */}
      <div className="mb-6">
        <Collapsible open={ingredientsExpanded} onOpenChange={setIngredientsExpanded}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0 h-auto">
              <h5 className="font-semibold text-gray-800">Ingredients</h5>
              {ingredientsExpanded ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2 mt-3">
            {recipe.ingredients?.map((ingredient, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-coral-400 rounded-full"></div>
                <span>{ingredient.amount} {ingredient.name}</span>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Instructions */}
      {recipe.instructions && recipe.instructions.length > 0 && (
        <div className="mb-6">
          <Collapsible open={instructionsExpanded} onOpenChange={setInstructionsExpanded}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between p-0 h-auto">
                <h5 className="font-semibold text-gray-800">Instructions</h5>
                {instructionsExpanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 mt-3">
              {recipe.instructions.map((instruction, index) => {
                // Remove existing step numbers from instruction text
                const cleanInstruction = instruction.replace(/^(\d+\.\s*|\d+\)\s*|Step\s*\d+:?\s*)/i, '');
                return (
                  <div key={index} className="flex items-start space-x-3 text-sm text-gray-600">
                    <Badge variant="outline" className="min-w-6 h-6 rounded-full p-0 flex items-center justify-center">
                      {index + 1}
                    </Badge>
                    <span>{cleanInstruction}</span>
                  </div>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}

      {/* Cooking Tips */}
      {recipe.cookingTips && (
        <Card className="bg-pastel-mint/20 border-pastel-mint/30 mb-6">
          <CardContent className="p-4">
            <h5 className="font-semibold text-gray-800 mb-2 flex items-center">
              <Lightbulb className="w-4 h-4 mr-2 text-yellow-500" />
              Cooking Tips
            </h5>
            <p className="text-sm text-gray-600">{recipe.cookingTips}</p>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button
          onClick={handleSaveRecipe}
          disabled={isSaving}
          className={`flex-1 font-semibold py-3 px-6 rounded-xl transition-colors geometric-shadow ${
            isFavorite(recipe.id) 
              ? "bg-coral-600 hover:bg-coral-700 text-white" 
              : "bg-coral-500 hover:bg-coral-600 text-white"
          }`}
        >
          <Star className={`w-4 h-4 mr-2 ${isFavorite(recipe.id) ? 'fill-current' : ''}`} />
          {isSaving ? "Saving..." : isFavorite(recipe.id) ? "Saved!" : "Save Recipe"}
        </Button>
        {onShuffle && (
          <Button
            variant="outline"
            className="flex-1 bg-white hover:bg-gray-50 border-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-colors"
            onClick={onShuffle}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Shuffle Recipe
          </Button>
        )}
      </div>
    </motion.div>
  );
}
