import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertUserProfileSchema, insertFavoriteRecipeSchema, insertIngredientSchema } from "@shared/schema";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { extractImageFromUrl } from "./image-extractor";
import { getFoodImageWithFallback, validateImageUrl } from "./utils/image";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Initialize Gemini AI
  const genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_MEAL_SPINNER || "" });
  
  // Get all ingredients
  app.get("/api/ingredients", async (req, res) => {
    try {
      const ingredients = await storage.getAllIngredients();
      res.json(ingredients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ingredients" });
    }
  });

  // Get ingredients by category
  app.get("/api/ingredients/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const ingredients = await storage.getIngredientsByCategory(category);
      res.json(ingredients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ingredients by category" });
    }
  });

  // Get all recipes
  app.get("/api/recipes", async (req, res) => {
    try {
      const recipes = await storage.getAllRecipes();
      res.json(recipes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recipes" });
    }
  });

  // Get recipes by ingredient combination using Gemini AI
  app.get("/api/recipes/search", async (req, res) => {
    try {
      const { protein, veggie, carb, nutritionStyle, dietaryRestrictions } = req.query;
      if (!protein || !veggie || !carb) {
        return res.status(400).json({ error: "Missing required ingredients" });
      }
      
      // Parse dietary restrictions if provided
      const restrictions = dietaryRestrictions 
        ? (Array.isArray(dietaryRestrictions) ? dietaryRestrictions : [dietaryRestrictions])
        : [];
      
      // Build prompt for Gemini
      const dietaryText = restrictions.length > 0 ? `, following ${restrictions.join(", ")} dietary restrictions` : "";
      const nutritionText = nutritionStyle ? ` with a ${nutritionStyle} nutrition approach` : "";
      
      const prompt = `Find a real-world recipe that includes these three main ingredients: ${protein}, ${veggie}, and ${carb}${dietaryText}${nutritionText}. 

Please search for an authentic recipe from reputable cooking websites or cookbooks and return the information in this exact JSON format. 

For the source field, provide an object with:
- label: A descriptive text like "Inspired by EatingWell's Shrimp & Broccoli Stir-Fry" or "Adapted from Allrecipes Chicken Teriyaki" (do NOT include the raw URL)
- url: The actual full URL of the source recipe website

If you cannot find a specific recipe image URL, provide a realistic food photography URL that represents this dish well:

{
  "title": "Recipe Name",
  "description": "Brief recipe description (1-2 sentences)",
  "imageUrl": "URL to recipe image from source, or realistic food photography URL for this dish",
  "cookingTime": 30,
  "servings": 4,
  "calories": 400,
  "protein": 25,
  "carbs": 45,
  "fats": 12,
  "fiber": 8,
  "keyIngredients": ["ingredient1", "ingredient2", "ingredient3"],
  "instructions": ["Step 1", "Step 2", "Step 3"],
  "cookingTip": "One helpful cooking tip",
  "source": "Full website URL or cookbook source (if from website, include complete URL like https://example.com/recipe)"
}

Make sure the recipe is authentic, includes all three specified ingredients, and matches the dietary requirements. Provide realistic nutritional estimates per serving.`;

      const response = await genai.models.generateContent({
        model: "gemini-2.0-flash",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              imageUrl: { type: "string" },
              cookingTime: { type: "number" },
              servings: { type: "number" },
              calories: { type: "number" },
              protein: { type: "number" },
              carbs: { type: "number" },
              fats: { type: "number" },
              fiber: { type: "number" },
              keyIngredients: { 
                type: "array",
                items: { type: "string" }
              },
              instructions: { 
                type: "array",
                items: { type: "string" }
              },
              cookingTip: { type: "string" },
              source: { 
                type: "object",
                properties: {
                  label: { type: "string" },
                  url: { type: "string" }
                },
                required: ["label", "url"]
              }
            },
            required: ["title", "description", "keyIngredients", "instructions"]
          }
        },
        contents: prompt,
      });

      const recipeText = response.text;
      if (!recipeText) {
        return res.status(500).json({ error: "Failed to generate recipe" });
      }

      const recipeData = JSON.parse(recipeText);
      
      // Get the main protein for image search
      const mainProtein = typeof protein === 'string' ? protein : 'food';
      
      console.log(`Getting food image for recipe: ${recipeData.title} with protein: ${mainProtein}`);
      
      // Use Unsplash API to get high-quality food images with fallback strategies
      let finalImageUrl = await getFoodImageWithFallback(recipeData.title, mainProtein);
      
      // Validate the image URL if it's not the default fallback
      if (finalImageUrl !== '/default-recipe.svg') {
        console.log(`Validating image URL: ${finalImageUrl}`);
        const isValid = await validateImageUrl(finalImageUrl);
        if (!isValid) {
          console.log('Image validation failed, using default image');
          finalImageUrl = '/default-recipe.svg';
        } else {
          console.log('Image validation successful');
        }
      }
      
      // Convert to our Recipe format and return as array for compatibility
      const recipe = {
        id: Date.now(), // Generate unique ID based on timestamp
        title: recipeData.title,
        description: recipeData.description || "",
        imageUrl: finalImageUrl,
        cookingTime: recipeData.cookingTime || 30,
        servings: recipeData.servings || 4,
        calories: recipeData.calories || 0,
        protein: recipeData.protein || 0,
        carbs: recipeData.carbs || 0,
        fats: recipeData.fats || 0,
        fiber: recipeData.fiber || 0,
        ingredients: recipeData.keyIngredients?.map((ingredient: string) => ({
          name: ingredient,
          amount: "As needed",
          category: "main"
        })) || [],
        instructions: recipeData.instructions || [],
        cookingTips: recipeData.cookingTip || "",
        requiredIngredients: { protein: protein as string, veggie: veggie as string, carb: carb as string },
        source: recipeData.source || null
      };
      
      res.json([recipe]); // Return as array for frontend compatibility
    } catch (error) {
      console.error("Recipe search error:", error);
      
      // Get the query parameters safely for fallback
      const proteinName = typeof protein === 'string' ? protein : 'Protein';
      const veggieName = typeof veggie === 'string' ? veggie : 'Vegetables';
      const carbName = typeof carb === 'string' ? carb : 'Carbs';
      
      // Fallback: Return a basic structured response
      const fallbackRecipe = {
        id: Date.now(), // Generate unique ID based on timestamp
        title: `${proteinName} with ${veggieName} and ${carbName}`,
        description: `A simple and nutritious meal combining ${proteinName}, ${veggieName}, and ${carbName}.`,
        imageUrl: "/default-recipe.svg",
        cookingTime: 25,
        servings: 4,
        calories: 350,
        protein: 20,
        carbs: 35,
        fats: 10,
        fiber: 5,
        ingredients: [
          { name: proteinName, amount: "1 serving", category: "protein" },
          { name: veggieName, amount: "1 cup", category: "veggie" },
          { name: carbName, amount: "1 serving", category: "carb" }
        ],
        instructions: [
          "Prepare your ingredients by washing and chopping as needed",
          `Cook the ${carbName} according to package directions`,
          `Prepare the ${proteinName} by your preferred cooking method`,
          `Cook the ${veggieName} until tender but still crisp`,
          "Combine all ingredients and season to taste",
          "Serve hot and enjoy!"
        ],
        cookingTips: "Season with herbs and spices to enhance flavor",
        requiredIngredients: { protein: proteinName, veggie: veggieName, carb: carbName },
        source: "Basic Recipe Template"
      };
      
      res.json([fallbackRecipe]);
    }
  });

  // Get recipe by ID
  app.get("/api/recipes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const recipe = await storage.getRecipeById(id);
      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }
      res.json(recipe);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recipe" });
    }
  });



  // Create ingredient with AI data
  app.post("/api/ingredients", async (req, res) => {
    try {
      const validatedData = insertIngredientSchema.parse(req.body);
      const ingredient = await storage.createIngredient(validatedData);
      res.json(ingredient);
    } catch (error) {
      res.status(400).json({ error: "Invalid ingredient data" });
    }
  });

  // Get all favorite recipes
  app.get("/api/favorites", isAuthenticated, async (req, res) => {
    try {
      const favorites = await storage.getFavoriteRecipes();
      res.json(favorites);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });

  // Add a recipe to favorites
  app.post("/api/favorites", isAuthenticated, async (req, res) => {
    try {
      console.log("Received favorite data:", JSON.stringify(req.body, null, 2));
      const validatedData = insertFavoriteRecipeSchema.parse(req.body);
      console.log("Validated data:", JSON.stringify(validatedData, null, 2));
      const favorite = await storage.addFavoriteRecipe(validatedData);
      res.json(favorite);
    } catch (error) {
      console.error("Add favorite error:", error);
      if (error instanceof Error) {
        console.error("Error details:", error.message);
      }
      res.status(400).json({ error: "Invalid favorite recipe data" });
    }
  });

  // Remove a recipe from favorites
  app.delete("/api/favorites/:recipeId", isAuthenticated, async (req, res) => {
    try {
      const recipeId = parseInt(req.params.recipeId);
      const success = await storage.removeFavoriteRecipe(recipeId);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Favorite not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to remove favorite" });
    }
  });

  // Check if a recipe is favorited
  app.get("/api/favorites/:recipeId", isAuthenticated, async (req, res) => {
    try {
      const recipeId = parseInt(req.params.recipeId);
      const isFavorite = await storage.isFavoriteRecipe(recipeId);
      res.json({ isFavorite });
    } catch (error) {
      res.status(500).json({ error: "Failed to check favorite status" });
    }
  });

  // Get user profile
  app.get("/api/profile", isAuthenticated, async (req, res) => {
    try {
      const profile = await storage.getUserProfile();
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Update user profile
  app.put("/api/profile", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertUserProfileSchema.parse(req.body);
      const profile = await storage.updateUserProfile(validatedData);
      res.json(profile);
    } catch (error) {
      res.status(400).json({ error: "Invalid profile data" });
    }
  });

  // Generate ingredient data using OpenAI
  app.post("/api/generate-ingredient", async (req, res) => {
    try {
      const { name, category } = req.body;
      
      if (!name || !category) {
        return res.status(400).json({ error: "Name and category are required" });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const systemPrompt = `You are a nutrition expert. Generate JSON data for food ingredients with accurate nutritional information per 100g serving. Always respond with valid JSON only, no additional text.

The response should include:
- emoji: A single relevant food emoji
- nutrients: Array of 3 key nutrients (use these values: iron, b12, protein, niacin, omega3, choline, fiber, vitaminC, folate, vitaminK, betaCarotene, lycopene, hydration, potassium, energy, manganese, antioxidants, calcium, probiotics, selenium, phosphorus, b6, magnesium)
- calories: Number (approximate calories per 100g)
- protein: Number (grams of protein per 100g) 
- carbs: Number (grams of carbohydrates per 100g)
- fats: Number (grams of fat per 100g)

Be accurate with nutritional values. For the category "${category}", focus on ingredients typical for that category.`;

      const userPrompt = `Generate nutritional data for: ${name} (category: ${category})`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3, // Lower temperature for more consistent nutritional data
      });

      const generatedData = JSON.parse(response.choices[0].message.content || "{}");
      
      // Validate the generated data structure
      const requiredFields = ['emoji', 'nutrients', 'calories', 'protein', 'carbs', 'fats'];
      const missingFields = requiredFields.filter(field => !(field in generatedData));
      
      if (missingFields.length > 0) {
        return res.status(500).json({ 
          error: "AI response missing required fields", 
          missing: missingFields 
        });
      }

      res.json(generatedData);
    } catch (error) {
      console.error("OpenAI API error:", error);
      res.status(500).json({ 
        error: "Failed to generate ingredient data", 
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
