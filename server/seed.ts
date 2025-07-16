import { db } from "./db";
import { users, ingredients, recipes, userProfiles } from "@shared/schema";

export async function seedDatabase() {
  try {
    console.log("🌱 Seeding database...");

    // Check if data already exists
    const existingIngredients = await db.select().from(ingredients).limit(1);
    if (existingIngredients.length > 0) {
      console.log("✅ Database already seeded");
      return;
    }

    // Seed ingredients
    const ingredientData = [
      // Proteins
      { name: "Chicken", category: "protein", emoji: "🐔", calories: 165, protein: 31, carbs: 0, fats: 4, nutrients: ["Protein", "B Vitamins"] },
      { name: "Salmon", category: "protein", emoji: "🐟", calories: 208, protein: 22, carbs: 0, fats: 12, nutrients: ["Omega-3", "Protein"] },
      { name: "Tofu", category: "protein", emoji: "🥩", calories: 70, protein: 8, carbs: 2, fats: 4, nutrients: ["Protein", "Iron"] },
      { name: "Beef", category: "protein", emoji: "🥩", calories: 250, protein: 26, carbs: 0, fats: 15, nutrients: ["Protein", "Iron", "B12"] },
      { name: "Eggs", category: "protein", emoji: "🥚", calories: 155, protein: 13, carbs: 1, fats: 11, nutrients: ["Protein", "Choline"] },

      // Vegetables
      { name: "Broccoli", category: "veggie", emoji: "🥦", calories: 34, protein: 3, carbs: 7, fats: 0, nutrients: ["Vitamin C", "Fiber"] },
      { name: "Bell Peppers", category: "veggie", emoji: "🫑", calories: 31, protein: 1, carbs: 7, fats: 0, nutrients: ["Vitamin C", "Antioxidants"] },
      { name: "Spinach", category: "veggie", emoji: "🥬", calories: 23, protein: 3, carbs: 4, fats: 0, nutrients: ["Iron", "Folate"] },
      { name: "Carrots", category: "veggie", emoji: "🥕", calories: 41, protein: 1, carbs: 10, fats: 0, nutrients: ["Beta Carotene", "Fiber"] },
      { name: "Zucchini", category: "veggie", emoji: "🥒", calories: 20, protein: 2, carbs: 4, fats: 0, nutrients: ["Vitamin C", "Potassium"] },

      // Carbs
      { name: "Brown Rice", category: "carb", emoji: "🍚", calories: 112, protein: 3, carbs: 23, fats: 1, nutrients: ["Fiber", "B Vitamins"] },
      { name: "Quinoa", category: "carb", emoji: "🌾", calories: 120, protein: 4, carbs: 22, fats: 2, nutrients: ["Complete Protein", "Fiber"] },
      { name: "Sweet Potato", category: "carb", emoji: "🍠", calories: 86, protein: 2, carbs: 20, fats: 0, nutrients: ["Beta Carotene", "Fiber"] },
      { name: "Pasta", category: "carb", emoji: "🍝", calories: 131, protein: 5, carbs: 25, fats: 1, nutrients: ["B Vitamins", "Iron"] },
      { name: "Oats", category: "carb", emoji: "🥣", calories: 389, protein: 17, carbs: 66, fats: 7, nutrients: ["Fiber", "Beta Glucan"] },
    ];

    await db.insert(ingredients).values(ingredientData);
    console.log("✅ Ingredients seeded");

    // Seed sample recipes
    const recipeData = [
      {
        title: "Teriyaki Chicken & Broccoli Bowl",
        description: "A delicious and healthy bowl with tender chicken and crisp broccoli over rice",
        imageUrl: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        cookingTime: 25,
        servings: 4,
        calories: 420,
        protein: 35,
        carbs: 45,
        fats: 12,
        fiber: 8,
        ingredients: [
          { name: "Chicken breast", amount: "1 lb", category: "protein" },
          { name: "Broccoli florets", amount: "2 cups", category: "veggie" },
          { name: "Brown rice", amount: "1 cup", category: "carb" },
          { name: "Teriyaki sauce", amount: "3 tbsp", category: "sauce" }
        ],
        instructions: [
          "Cook brown rice according to package directions",
          "Cut chicken into bite-sized pieces and season",
          "Heat oil in a large skillet over medium-high heat",
          "Cook chicken until golden brown and cooked through",
          "Add broccoli and stir-fry for 3-4 minutes",
          "Add teriyaki sauce and toss to coat",
          "Serve over rice"
        ],
        cookingTips: "For best results, don't overcrowd the pan when cooking chicken. Steam broccoli until bright green and tender-crisp.",
        requiredIngredients: { protein: "Chicken", veggie: "Broccoli", carb: "Brown Rice" },
        source: {
          label: "Inspired by EatingWell's Teriyaki Chicken Bowl",
          url: "https://www.eatingwell.com/recipe/279007/teriyaki-chicken-bowl/"
        }
      },
      {
        title: "Grilled Salmon with Roasted Vegetables",
        description: "Perfectly grilled salmon with colorful roasted vegetables and quinoa",
        imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        cookingTime: 30,
        servings: 4,
        calories: 380,
        protein: 28,
        carbs: 35,
        fats: 16,
        fiber: 6,
        ingredients: [
          { name: "Salmon fillet", amount: "1.5 lbs", category: "protein" },
          { name: "Bell peppers", amount: "2 large", category: "veggie" },
          { name: "Quinoa", amount: "1 cup", category: "carb" },
          { name: "Olive oil", amount: "2 tbsp", category: "fat" }
        ],
        instructions: [
          "Preheat oven to 425°F",
          "Cook quinoa according to package directions",
          "Cut bell peppers into strips and toss with olive oil",
          "Roast vegetables for 20 minutes",
          "Season salmon with salt and pepper",
          "Grill salmon for 4-5 minutes per side",
          "Serve salmon over quinoa with roasted vegetables"
        ],
        cookingTips: "Don't flip salmon too early - let it develop a nice crust. Vegetables should be tender but still have some bite.",
        requiredIngredients: { protein: "Salmon", veggie: "Bell Peppers", carb: "Quinoa" },
        source: {
          label: "Adapted from Allrecipes Grilled Salmon",
          url: "https://www.allrecipes.com/recipe/12720/grilled-salmon-i/"
        }
      }
    ];

    await db.insert(recipes).values(recipeData);
    console.log("✅ Recipes seeded");

    // Create default user profile
    await db.insert(userProfiles).values({
      nutritionStyle: "balanced",
      dietaryRestrictions: [],
      macroGoals: { protein: 30, carbs: 40, fats: 30 }
    });
    console.log("✅ User profile seeded");

    console.log("🌱 Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}