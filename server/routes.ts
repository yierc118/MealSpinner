import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProfileSchema } from "@shared/schema";
import OpenAI from "openai";

export async function registerRoutes(app: Express): Promise<Server> {
  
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

  // Get recipes by ingredient combination (must come before /:id route)
  app.get("/api/recipes/search", async (req, res) => {
    try {
      const { protein, veggie, carb } = req.query;
      if (!protein || !veggie || !carb) {
        return res.status(400).json({ error: "Missing required ingredients" });
      }
      
      const recipes = await storage.getRecipesByIngredients(
        protein as string,
        veggie as string,
        carb as string
      );
      res.json(recipes);
    } catch (error) {
      res.status(500).json({ error: "Failed to search recipes" });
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

  // Get user profile
  app.get("/api/profile", async (req, res) => {
    try {
      const profile = await storage.getUserProfile();
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Update user profile
  app.put("/api/profile", async (req, res) => {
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
