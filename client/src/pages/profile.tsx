import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { type UserProfile } from "@shared/schema";
import { User, Scale, Dumbbell, Leaf, Sprout, Save, LogIn, UserPlus, Mail } from "lucide-react";
import IngredientManager from "@/components/ingredient-manager";

export default function Profile() {
  const { toast } = useToast();
  const [selectedStyle, setSelectedStyle] = useState<string>("balanced");
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
  });

  // Update local state when profile data loads
  useEffect(() => {
    if (profile) {
      setSelectedStyle(profile.nutritionStyle);
      setDietaryRestrictions(profile.dietaryRestrictions || []);
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: Partial<UserProfile>) => {
      const response = await apiRequest("PUT", "/api/profile", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Profile updated!",
        description: "Your nutrition preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const nutritionStyles = [
    {
      key: "balanced",
      title: "Balanced",
      description: "Equal protein, carbs, and fats",
      icon: Scale,
      color: "bg-blue-50 border-blue-200",
      iconColor: "text-blue-600",
    },
    {
      key: "high-protein",
      title: "High Protein",
      description: "Enhanced protein intake",
      icon: Dumbbell,
      color: "bg-red-50 border-red-200",
      iconColor: "text-red-600",
    },
    {
      key: "low-carb",
      title: "Low Carb",
      description: "Reduced carbohydrates",
      icon: Leaf,
      color: "bg-green-50 border-green-200",
      iconColor: "text-green-600",
    },
    {
      key: "plant-based",
      title: "Plant-Based",
      description: "Plant-focused nutrition",
      icon: Sprout,
      color: "bg-green-50 border-green-200",
      iconColor: "text-green-600",
    },
  ];

  const dietaryOptions = [
    "Gluten-Free",
    "Dairy-Free",
    "Vegan",
    "Vegetarian",
    "Keto",
    "Paleo",
  ];

  const handleDietaryRestrictionChange = (restriction: string, checked: boolean) => {
    if (checked) {
      setDietaryRestrictions([...dietaryRestrictions, restriction]);
    } else {
      setDietaryRestrictions(dietaryRestrictions.filter(r => r !== restriction));
    }
  };

  const handleSave = () => {
    updateProfileMutation.mutate({
      nutritionStyle: selectedStyle,
      dietaryRestrictions,
    });
  };

  const handleLogin = () => {
    // Mock login - in real app this would integrate with auth service
    setIsLoggedIn(true);
    setUserEmail("user@example.com");
    toast({
      title: "Logged in successfully!",
      description: "Welcome back to Meal Spinner.",
    });
  };

  const handleSignUp = () => {
    // Mock signup - in real app this would integrate with auth service
    setIsLoggedIn(true);
    setUserEmail("newuser@example.com");
    toast({
      title: "Account created!",
      description: "Welcome to Meal Spinner.",
    });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail(null);
    toast({
      title: "Logged out",
      description: "See you again soon!",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-20">
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl geometric-shadow isometric-card">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-coral-500 to-coral-600 rounded-full flex items-center justify-center mx-auto mb-4 geometric-shadow">
            <User className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
            Your Profile
          </CardTitle>
          <p className="text-gray-600">
            Customize your meal preferences and account settings
          </p>
        </CardHeader>
        
        <CardContent className="space-y-8">
          {/* Account Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Settings</h3>
            {isLoggedIn ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Mail className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">Logged in as</div>
                      <div className="text-sm text-gray-600">{userEmail}</div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    Log Out
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="text-center mb-4">
                  <div className="text-gray-600 mb-4">Sign in to save your preferences and sync across devices</div>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      onClick={handleSignUp}
                      className="bg-coral-500 hover:bg-coral-600 text-white font-semibold px-6 py-2 rounded-xl transition-colors geometric-shadow"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Sign Up
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleLogin}
                      className="border-coral-200 text-coral-600 hover:bg-coral-50 font-semibold px-6 py-2 rounded-xl transition-colors"
                    >
                      <LogIn className="w-4 h-4 mr-2" />
                      Log In
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Nutrition Style Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Nutrition Style</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {nutritionStyles.map((style) => {
                const Icon = style.icon;
                const isSelected = selectedStyle === style.key;
                return (
                  <div
                    key={style.key}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? "border-coral-500 bg-coral-50"
                        : "border-gray-200 hover:border-coral-300"
                    }`}
                    onClick={() => setSelectedStyle(style.key)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${style.color}`}>
                        <Icon className={`w-4 h-4 ${style.iconColor}`} />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800">{style.title}</div>
                        <div className="text-sm text-gray-600">{style.description}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dietary Restrictions */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Dietary Restrictions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {dietaryOptions.map((restriction) => (
                <div key={restriction} className="flex items-center space-x-2">
                  <Checkbox
                    id={restriction}
                    checked={dietaryRestrictions.includes(restriction)}
                    onCheckedChange={(checked) => 
                      handleDietaryRestrictionChange(restriction, checked as boolean)
                    }
                    className="border-gray-300 data-[state=checked]:bg-coral-500 data-[state=checked]:border-coral-500"
                  />
                  <Label 
                    htmlFor={restriction}
                    className="text-sm font-medium text-gray-700 cursor-pointer"
                  >
                    {restriction}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Ingredient Manager */}
          <IngredientManager />

          {/* Save Button */}
          <div className="flex justify-center pt-6">
            <Button
              onClick={handleSave}
              disabled={updateProfileMutation.isPending}
              className="bg-coral-500 hover:bg-coral-600 text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 geometric-shadow"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateProfileMutation.isPending ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}