import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useIngredientStore } from "@/lib/ingredient-store";
import { type Ingredient } from "@shared/schema";
import { ChevronDown, ChevronUp, Plus, Trash2, Settings2 } from "lucide-react";

const addIngredientSchema = z.object({
  name: z.string().min(1, "Ingredient name is required"),
  category: z.enum(["protein", "veggie", "carb"], {
    required_error: "Please select a category",
  }),
});

type AddIngredientForm = z.infer<typeof addIngredientSchema>;

export default function IngredientManager() {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);
  
  const { 
    ingredients, 
    addIngredient, 
    removeIngredient, 
    getIngredientsByCategory,
    resetToDefaults 
  } = useIngredientStore();

  // Fetch default ingredients for duplicate checking
  const { data: defaultIngredients } = useQuery<Ingredient[]>({
    queryKey: ["/api/ingredients"],
  });

  const form = useForm<AddIngredientForm>({
    resolver: zodResolver(addIngredientSchema),
    defaultValues: {
      name: "",
      category: undefined,
    },
  });

  const categories = [
    { key: "protein", label: "Protein", color: "bg-red-50 border-red-200 text-red-700" },
    { key: "veggie", label: "Vegetables", color: "bg-green-50 border-green-200 text-green-700" },
    { key: "carb", label: "Carbs", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
  ];

  const toggleCategoryExpansion = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const onSubmit = async (data: AddIngredientForm) => {
    setIsGenerating(true);
    try {
      await addIngredient(data.name, data.category, defaultIngredients || []);
      form.reset();
      toast({
        title: "Ingredient added!",
        description: `${data.name} has been added to ${data.category === 'veggie' ? 'vegetables' : data.category} with AI-generated nutritional data.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add ingredient. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRemoveIngredient = (id: number, name: string) => {
    removeIngredient(id);
    toast({
      title: "Ingredient removed",
      description: `${name} has been removed from your ingredients.`,
    });
  };

  const handleResetToDefaults = () => {
    resetToDefaults();
    toast({
      title: "Ingredients reset",
      description: "All ingredients have been reset to defaults.",
    });
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Spinner Wheel Settings</h3>
      
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between border-gray-200 hover:bg-gray-50"
          >
            <div className="flex items-center space-x-2">
              <Settings2 className="w-4 h-4" />
              <span>Manage Ingredients</span>
              <Badge variant="secondary" className="ml-2">
                {ingredients.length} total
              </Badge>
            </div>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="space-y-6 mt-4">
          {/* Add New Ingredient Form */}
          <Card className="border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Add New Ingredient</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ingredient Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Chickpeas"
                              {...field}
                              className="border-gray-300 focus:border-coral-500"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="border-gray-300 focus:border-coral-500">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="protein">Protein</SelectItem>
                              <SelectItem value="veggie">Vegetables</SelectItem>
                              <SelectItem value="carb">Carbs</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button
                      type="submit"
                      disabled={isGenerating}
                      className="bg-coral-500 hover:bg-coral-600 text-white disabled:opacity-50"
                    >
                      {isGenerating ? (
                        <>
                          <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          Add Ingredient
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleResetToDefaults}
                      className="text-gray-600 border-gray-300 hover:bg-gray-50"
                    >
                      Reset to Defaults
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Current Ingredients by Category */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800 text-sm">Current Ingredients</h4>
            
            {categories.map((category) => {
              const categoryIngredients = getIngredientsByCategory(category.key);
              const isExpanded = expandedCategories.has(category.key);
              
              return (
                <Card key={category.key} className="border-gray-200">
                  <div
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleCategoryExpansion(category.key)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Badge className={category.color}>
                          {category.label}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {categoryIngredients.length} ingredients
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-100">
                      <div className="grid grid-cols-1 gap-2 pt-3">
                        {categoryIngredients.length === 0 ? (
                          <p className="text-sm text-gray-500 italic">
                            No ingredients in this category yet.
                          </p>
                        ) : (
                          categoryIngredients.map((ingredient) => {
                            const hasAiData = ingredient.calories! > 0 || ingredient.protein! > 0 || ingredient.carbs! > 0 || ingredient.fats! > 0;
                            return (
                              <div
                                key={ingredient.id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                              >
                                <div className="flex items-center space-x-3 flex-1">
                                  <span className="text-lg">{ingredient.emoji}</span>
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-sm font-medium text-gray-700">
                                        {ingredient.name}
                                      </span>
                                      {hasAiData && (
                                        <Badge variant="secondary" className="text-xs bg-coral-100 text-coral-700 border-coral-200">
                                          AI Enhanced
                                        </Badge>
                                      )}
                                    </div>
                                    {hasAiData && (
                                      <div className="text-xs text-gray-500 mt-1">
                                        {ingredient.calories}cal • {ingredient.protein}g protein • {ingredient.carbs}g carbs • {ingredient.fats}g fat
                                      </div>
                                    )}
                                    {ingredient.nutrients && ingredient.nutrients.length > 0 && (
                                      <div className="flex space-x-1 mt-1">
                                        {ingredient.nutrients.slice(0, 3).map((nutrient, index) => (
                                          <span
                                            key={index}
                                            className="text-xs px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded"
                                          >
                                            {nutrient}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveIngredient(ingredient.id, ingredient.name)}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0 flex-shrink-0"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}