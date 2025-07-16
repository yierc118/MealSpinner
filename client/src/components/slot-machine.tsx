import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dice1, Lock, Unlock } from "lucide-react";
import { type Ingredient } from "@shared/schema";

// SlotReel component for animated spinning effect
const SlotReel = ({ ingredients, finalIngredient, category }: { 
  ingredients: Ingredient[], 
  finalIngredient: Ingredient | null,
  category: string 
}) => {
  const [animationPhase, setAnimationPhase] = useState<'spinning' | 'stopping' | 'stopped'>('spinning');
  
  // Create a longer list of ingredients for the reel effect (repeat ingredients)
  const reelIngredients = [...ingredients, ...ingredients, ...ingredients];
  
  // Stagger the stopping animation based on category
  const stopDelay = category === 'protein' ? 500 : category === 'veggie' ? 800 : 1100;
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimationPhase('stopping');
    }, stopDelay);
    
    return () => clearTimeout(timer);
  }, [stopDelay]);
  
  useEffect(() => {
    if (animationPhase === 'stopping') {
      const timer = setTimeout(() => {
        setAnimationPhase('stopped');
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [animationPhase]);
  
  const categoryColor = {
    protein: 'bg-red-50 border-red-100',
    veggie: 'bg-green-50 border-green-100',
    carb: 'bg-yellow-50 border-yellow-100',
  }[category];
  
  const getNutrientColor = (nutrient: string) => {
    const colorMap: { [key: string]: string } = {
      'iron': 'bg-red-400',
      'b12': 'bg-orange-400',
      'protein': 'bg-red-400',
      'niacin': 'bg-yellow-400',
      'omega3': 'bg-blue-400',
      'choline': 'bg-purple-400',
      'fiber': 'bg-gray-400',
      'vitaminC': 'bg-green-400',
      'folate': 'bg-yellow-400',
      'vitaminK': 'bg-green-400',
      'betaCarotene': 'bg-orange-400',
      'lycopene': 'bg-red-400',
      'hydration': 'bg-blue-400',
      'potassium': 'bg-gray-400',
      'energy': 'bg-amber-400',
      'manganese': 'bg-brown-400',
      'antioxidants': 'bg-purple-400',
    };
    return colorMap[nutrient] || 'bg-gray-400';
  };
  
  if (animationPhase === 'stopped') {
    return (
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="slot-item w-full"
      >
        {finalIngredient ? (
          <div className={`p-3 rounded-lg border ${categoryColor} w-full`}>
            <div className="text-3xl mb-2">{finalIngredient.emoji}</div>
            <div className="text-sm font-medium text-gray-700 mb-2 min-h-[20px]">
              {finalIngredient.name}
            </div>
            <div className="flex justify-center space-x-1 min-h-[8px]">
              {finalIngredient.nutrients?.slice(0, 3).map((nutrient, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${getNutrientColor(nutrient)}`}
                  title={nutrient}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 w-full">
            <div className="text-3xl mb-2">❓</div>
            <div className="text-sm font-medium text-gray-500 min-h-[20px]">
              No ingredient
            </div>
            <div className="min-h-[8px]"></div>
          </div>
        )}
      </motion.div>
    );
  }
  
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        className="flex flex-col space-y-2"
        animate={{
          y: animationPhase === 'spinning' ? [-120, -240, -360] : [0, -60, -120]
        }}
        transition={{
          duration: animationPhase === 'spinning' ? 0.5 : 0.3,
          ease: animationPhase === 'spinning' ? "linear" : "easeOut",
          repeat: animationPhase === 'spinning' ? Infinity : 0,
        }}
      >
        {reelIngredients.map((ingredient, index) => (
          <div
            key={`${ingredient.id}-${index}`}
            className={`p-3 rounded-lg border ${categoryColor} w-full opacity-80`}
          >
            <div className="text-3xl mb-2">{ingredient.emoji}</div>
            <div className="text-sm font-medium text-gray-700 mb-2 min-h-[20px]">
              {ingredient.name}
            </div>
            <div className="flex justify-center space-x-1 min-h-[8px]">
              {ingredient.nutrients?.slice(0, 3).map((nutrient, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${getNutrientColor(nutrient)}`}
                  title={nutrient}
                />
              ))}
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

interface SlotMachineProps {
  ingredients: Ingredient[];
  onSelectionChange: (selection: {
    protein: Ingredient | null;
    veggie: Ingredient | null;
    carb: Ingredient | null;
  }) => void;
  selectedIngredients: {
    protein: Ingredient | null;
    veggie: Ingredient | null;
    carb: Ingredient | null;
  };
}

export default function SlotMachine({ ingredients, onSelectionChange, selectedIngredients }: SlotMachineProps) {
  const [lockedWheels, setLockedWheels] = useState<Set<string>>(new Set());
  const [spinning, setSpinning] = useState(false);

  const categories = {
    protein: ingredients.filter(i => i.category === "protein"),
    veggie: ingredients.filter(i => i.category === "veggie"),
    carb: ingredients.filter(i => i.category === "carb"),
  };

  // Initialize with first ingredient from each category
  useEffect(() => {
    if (categories.protein.length > 0 && categories.veggie.length > 0 && categories.carb.length > 0) {
      if (!selectedIngredients.protein && !selectedIngredients.veggie && !selectedIngredients.carb) {
        onSelectionChange({
          protein: categories.protein[0],
          veggie: categories.veggie[0],
          carb: categories.carb[0],
        });
      }
    }
  }, [ingredients]);

  const toggleLock = (wheel: string) => {
    setLockedWheels(prevLocked => {
      const newLockedWheels = new Set(prevLocked);
      if (newLockedWheels.has(wheel)) {
        newLockedWheels.delete(wheel);
        console.log(`🔓 Unlocked ${wheel}. Current locked wheels:`, Array.from(newLockedWheels));
      } else {
        newLockedWheels.add(wheel);
        console.log(`🔒 Locked ${wheel}. Current locked wheels:`, Array.from(newLockedWheels));
      }
      return newLockedWheels;
    });
  };

  const spin = () => {
    if (spinning) {
      console.log('⚠️ Spin already in progress, ignoring');
      return;
    }
    
    console.log('🎰 Starting spin. Current locked wheels:', Array.from(lockedWheels));
    setSpinning(true);
    
    // Create a new selection object with current values
    const newSelection = { ...selectedIngredients };
    const categoriesToSpin = Object.keys(categories).filter(category => !lockedWheels.has(category));
    
    console.log('Categories to spin:', categoriesToSpin);
    console.log('Available ingredients per category:', {
      protein: categories.protein.length,
      veggie: categories.veggie.length,
      carb: categories.carb.length
    });

    // Only spin unlocked wheels - ensure we get different ingredients
    categoriesToSpin.forEach((category) => {
      console.log(`  ${category}: 🔄 SPINNING`);
      
      const categoryIngredients = categories[category as keyof typeof categories];
      const currentIngredient = selectedIngredients[category as keyof typeof selectedIngredients];
      
      if (categoryIngredients.length > 0) {
        let newIngredient;
        let attempts = 0;
        const maxAttempts = 10;
        
        // Try to get a different ingredient (avoid getting same one if possible)
        do {
          const randomIndex = Math.floor(Math.random() * categoryIngredients.length);
          newIngredient = categoryIngredients[randomIndex];
          attempts++;
        } while (
          categoryIngredients.length > 1 && 
          newIngredient.id === currentIngredient?.id && 
          attempts < maxAttempts
        );
        
        newSelection[category as keyof typeof newSelection] = newIngredient;
        console.log(`    → Selected: ${newIngredient.name} (was: ${currentIngredient?.name || 'none'})`);
      }
    });

    // Show locked categories in log
    Object.keys(categories).forEach((category) => {
      if (lockedWheels.has(category)) {
        console.log(`  ${category}: 🔒 LOCKED (keeping: ${selectedIngredients[category as keyof typeof selectedIngredients]?.name || 'none'})`);
      }
    });

    console.log('🎯 Final selection:', {
      protein: newSelection.protein?.name,
      veggie: newSelection.veggie?.name,
      carb: newSelection.carb?.name
    });

    // Apply the new selection immediately to trigger UI updates
    onSelectionChange(newSelection);

    // Stop spinning animation after delay
    setTimeout(() => {
      setSpinning(false);
      console.log('✅ Spin complete');
    }, 1000);
  };

  const getNutrientColor = (nutrient: string) => {
    const colorMap: { [key: string]: string } = {
      'iron': 'bg-red-400',
      'b12': 'bg-orange-400',
      'protein': 'bg-red-400',
      'niacin': 'bg-yellow-400',
      'omega3': 'bg-blue-400',
      'choline': 'bg-purple-400',
      'fiber': 'bg-gray-400',
      'vitaminC': 'bg-green-400',
      'folate': 'bg-yellow-400',
      'vitaminK': 'bg-green-400',
      'betaCarotene': 'bg-orange-400',
      'lycopene': 'bg-red-400',
      'hydration': 'bg-blue-400',
      'potassium': 'bg-gray-400',
      'energy': 'bg-amber-400',
      'manganese': 'bg-brown-400',
      'antioxidants': 'bg-purple-400',
    };
    return colorMap[nutrient] || 'bg-gray-400';
  };

  const renderWheel = (category: string, ingredient: Ingredient | null) => {
    const isLocked = lockedWheels.has(category);
    const categoryColor = {
      protein: 'bg-red-50 border-red-100',
      veggie: 'bg-green-50 border-green-100',
      carb: 'bg-yellow-50 border-yellow-100',
    }[category];

    return (
      <div key={category} className="slot-wheel relative h-full">
        <div className={`bg-white rounded-xl p-4 text-center relative overflow-hidden h-full flex flex-col border-4 border-red-800 shadow-lg ${categoryColor}`}>
          <div className="absolute top-2 right-2 z-10">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleLock(category)}
              className={`w-8 h-8 p-0 rounded-full transition-colors ${
                isLocked 
                  ? 'bg-coral-200 hover:bg-coral-300' 
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              {isLocked ? (
                <Lock className="w-3 h-3 text-coral-600" />
              ) : (
                <Unlock className="w-3 h-3 text-gray-600" />
              )}
            </Button>
          </div>
          
          <h4 className="font-semibold text-gray-800 mb-3 text-sm capitalize">
            {category === 'veggie' ? 'Vegetables' : category}
          </h4>
          
          <div className="slot-items flex-1 flex items-center justify-center relative overflow-hidden">
            <div className="w-full min-h-[120px] flex items-center justify-center relative">
              {spinning && !isLocked ? (
                <SlotReel 
                  ingredients={categories[category as keyof typeof categories]} 
                  finalIngredient={ingredient}
                  category={category}
                />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${ingredient?.id || 'empty'}-static`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="slot-item w-full"
                  >
                  {ingredient ? (
                    <div className={`p-3 rounded-lg border ${categoryColor} w-full`}>
                      <div className="text-3xl mb-2">{ingredient.emoji}</div>
                      <div className="text-sm font-medium text-gray-700 mb-2 min-h-[20px]">
                        {ingredient.name}
                      </div>
                      <div className="flex justify-center space-x-1 min-h-[8px]">
                        {ingredient.nutrients?.slice(0, 3).map((nutrient, index) => (
                          <div
                            key={index}
                            className={`w-2 h-2 rounded-full ${getNutrientColor(nutrient)}`}
                            title={nutrient}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 w-full">
                      <div className="text-3xl mb-2">❓</div>
                      <div className="text-sm font-medium text-gray-500 min-h-[20px]">
                        No ingredient
                      </div>
                      <div className="min-h-[8px]"></div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Slot Machine Frame with Red Border and Yellow Lights */}
      <div className="relative bg-gradient-to-br from-red-500 to-red-600 rounded-3xl p-4 shadow-2xl">
        {/* Yellow Lights Around Border */}
        <div className="absolute inset-0 rounded-3xl pointer-events-none">
          {/* Top lights */}
          <div className="absolute top-3 left-1/2 transform -translate-x-1/2 flex space-x-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={`top-${i}`}
                className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg animate-pulse"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
          
          {/* Bottom lights */}
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={`bottom-${i}`}
                className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg animate-pulse"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
          
          {/* Left lights */}
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex flex-col space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={`left-${i}`}
                className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg animate-pulse"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          
          {/* Right lights */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex flex-col space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={`right-${i}`}
                className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg animate-pulse"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
        
        {/* Inner Content */}
        <div className="relative bg-white/10 backdrop-blur-sm rounded-xl p-4 border-2 border-white/20 mx-4 my-4">
          <div className="grid grid-cols-3 gap-4 mb-6 min-h-[200px] items-stretch">
            {renderWheel('protein', selectedIngredients.protein)}
            {renderWheel('veggie', selectedIngredients.veggie)}
            {renderWheel('carb', selectedIngredients.carb)}
          </div>

          {/* Spin Button */}
          <div className="text-center">
            <Button
              onClick={spin}
              disabled={spinning}
              className="bg-white hover:bg-gray-50 text-coral-600 font-bold py-4 px-8 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 geometric-shadow"
            >
              <div className="flex items-center justify-center space-x-2">
                <motion.div
                  animate={{ rotate: spinning ? 360 : 0 }}
                  transition={{ duration: 1, repeat: spinning ? Infinity : 0, ease: "linear" }}
                >
                  <Dice1 className="w-6 h-6" />
                </motion.div>
                <span className="text-lg">{spinning ? 'SPINNING...' : 'SPIN'}</span>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Current Combination Display */}
      {selectedIngredients.protein && selectedIngredients.veggie && selectedIngredients.carb && (
        <Card className="bg-pastel-sky/20 border-pastel-sky/30 backdrop-blur-sm">
          <CardContent className="p-4">
            <h4 className="font-semibold text-gray-800 mb-3 text-center">Current Combination</h4>
            <div className="flex justify-center items-center space-x-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-2">
                  <span className="text-xl">{selectedIngredients.protein.emoji}</span>
                </div>
                <div className="text-xs text-gray-600">{selectedIngredients.protein.name}</div>
              </div>
              <div className="text-coral-500 font-bold">+</div>
              <div className="text-center">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-2">
                  <span className="text-xl">{selectedIngredients.veggie.emoji}</span>
                </div>
                <div className="text-xs text-gray-600">{selectedIngredients.veggie.name}</div>
              </div>
              <div className="text-coral-500 font-bold">+</div>
              <div className="text-center">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-2">
                  <span className="text-xl">{selectedIngredients.carb.emoji}</span>
                </div>
                <div className="text-xs text-gray-600">{selectedIngredients.carb.name}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
