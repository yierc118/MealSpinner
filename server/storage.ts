import { 
  users, 
  ingredients, 
  recipes, 
  userProfiles,
  favoriteRecipes,
  type User, 
  type InsertUser,
  type Ingredient,
  type InsertIngredient,
  type Recipe,
  type InsertRecipe,
  type UserProfile,
  type InsertUserProfile,
  type FavoriteRecipe,
  type InsertFavoriteRecipe
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Ingredient operations
  getAllIngredients(): Promise<Ingredient[]>;
  getIngredientsByCategory(category: string): Promise<Ingredient[]>;
  createIngredient(ingredient: InsertIngredient): Promise<Ingredient>;
  
  // Recipe operations
  getAllRecipes(): Promise<Recipe[]>;
  getRecipeById(id: number): Promise<Recipe | undefined>;
  getRecipesByIngredients(protein: string, veggie: string, carb: string): Promise<Recipe[]>;
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  
  // User profile operations
  getUserProfile(): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(profile: Partial<UserProfile>): Promise<UserProfile>;
  
  // Favorites operations
  getFavoriteRecipes(): Promise<FavoriteRecipe[]>;
  addFavoriteRecipe(recipe: InsertFavoriteRecipe): Promise<FavoriteRecipe>;
  removeFavoriteRecipe(recipeId: number): Promise<boolean>;
  isFavoriteRecipe(recipeId: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private ingredients: Map<number, Ingredient>;
  private recipes: Map<number, Recipe>;
  private userProfiles: Map<number, UserProfile>;
  private favoriteRecipes: Map<number, FavoriteRecipe>;
  private currentUserId: number;
  private currentIngredientId: number;
  private currentRecipeId: number;
  private currentProfileId: number;
  private currentFavoriteId: number;

  constructor() {
    this.users = new Map();
    this.ingredients = new Map();
    this.recipes = new Map();
    this.userProfiles = new Map();
    this.favoriteRecipes = new Map();
    this.currentUserId = 1;
    this.currentIngredientId = 1;
    this.currentRecipeId = 1;
    this.currentProfileId = 1;
    this.currentFavoriteId = 1;
    
    this.seedData();
  }

  private seedData() {
    // Seed ingredients
    const ingredientData: InsertIngredient[] = [
      // Proteins
      { name: "Chicken", category: "protein", emoji: "🐔", nutrients: ["protein", "niacin"], calories: 165, protein: 31, carbs: 0, fats: 4 },
      { name: "Salmon", category: "protein", emoji: "🐟", nutrients: ["omega3", "protein"], calories: 208, protein: 25, carbs: 0, fats: 12 },
      { name: "Tofu", category: "protein", emoji: "🥛", nutrients: ["protein", "iron"], calories: 76, protein: 8, carbs: 2, fats: 5 },
      { name: "Beef", category: "protein", emoji: "🥩", nutrients: ["iron", "b12"], calories: 250, protein: 26, carbs: 0, fats: 15 },
      { name: "Eggs", category: "protein", emoji: "🥚", nutrients: ["protein", "choline"], calories: 78, protein: 6, carbs: 1, fats: 5 },
      { name: "White Fish", category: "protein", emoji: "🐟", nutrients: ["lean protein", "b12", "phosphorus"], calories: 96, protein: 20, carbs: 0, fats: 1.5 },
      { name: "Tempeh", category: "protein", emoji: "🌱", nutrients: ["plant protein", "iron", "calcium"], calories: 192, protein: 19, carbs: 9, fats: 11 },
      { name: "Lamb", category: "protein", emoji: "🐑", nutrients: ["protein", "iron", "zinc"], calories: 294, protein: 25, carbs: 0, fats: 21 },
      { name: "Prawn", category: "protein", emoji: "🦐", nutrients: ["protein", "selenium", "b12"], calories: 99, protein: 24, carbs: 0.2, fats: 0.3 },
      { name: "Scallop", category: "protein", emoji: "🐚", nutrients: ["protein", "b12", "zinc"], calories: 88, protein: 17, carbs: 3.2, fats: 0.8 },
      
      // Vegetables
      { name: "Broccoli", category: "veggie", emoji: "🥦", nutrients: ["vitaminC", "folate"], calories: 34, protein: 3, carbs: 7, fats: 0 },
      { name: "Spinach", category: "veggie", emoji: "🥬", nutrients: ["iron", "vitaminK"], calories: 23, protein: 3, carbs: 4, fats: 0 },
      { name: "Bell Peppers", category: "veggie", emoji: "🫑", nutrients: ["vitaminC", "antioxidants"], calories: 31, protein: 1, carbs: 7, fats: 0 },
      { name: "Carrots", category: "veggie", emoji: "🥕", nutrients: ["betaCarotene", "fiber"], calories: 41, protein: 1, carbs: 10, fats: 0 },
      { name: "Zucchini", category: "veggie", emoji: "🥒", nutrients: ["potassium", "vitaminC"], calories: 20, protein: 2, carbs: 4, fats: 0 },
      { name: "String Beans", category: "veggie", emoji: "🌿", nutrients: ["fiber", "vitamin C", "folate"], calories: 31, protein: 1.8, carbs: 7, fats: 0.2 },
      { name: "Cauliflower", category: "veggie", emoji: "🥦", nutrients: ["vitamin C", "fiber", "choline"], calories: 25, protein: 2, carbs: 5, fats: 0.3 },
      { name: "Mushrooms", category: "veggie", emoji: "🍄", nutrients: ["selenium", "vitamin D", "antioxidants"], calories: 22, protein: 3.1, carbs: 3.3, fats: 0.3 },
      { name: "Cucumber", category: "veggie", emoji: "🥒", nutrients: ["hydration", "vitamin K", "low calorie"], calories: 16, protein: 0.7, carbs: 3.6, fats: 0.1 },
      
      // Carbs
      { name: "Brown Rice", category: "carb", emoji: "🍚", nutrients: ["fiber", "manganese"], calories: 111, protein: 3, carbs: 23, fats: 1 },
      { name: "Quinoa", category: "carb", emoji: "🌾", nutrients: ["protein", "fiber"], calories: 222, protein: 8, carbs: 39, fats: 4 },
      { name: "Sweet Potato", category: "carb", emoji: "🍠", nutrients: ["betaCarotene", "fiber"], calories: 112, protein: 2, carbs: 26, fats: 0 },
      { name: "Pasta", category: "carb", emoji: "🍝", nutrients: ["energy", "folate"], calories: 131, protein: 5, carbs: 25, fats: 1 },
      { name: "Oats", category: "carb", emoji: "🥣", nutrients: ["fiber", "protein"], calories: 389, protein: 17, carbs: 66, fats: 7 },
      { name: "Pumpkin", category: "carb", emoji: "🎃", nutrients: ["vitamin A", "fiber", "beta-carotene"], calories: 26, protein: 1, carbs: 6.5, fats: 0.1 },
      { name: "Soba Noodles", category: "carb", emoji: "🍜", nutrients: ["manganese", "fiber", "plant protein"], calories: 99, protein: 5, carbs: 21, fats: 0.1 },
      { name: "Udon Noodles", category: "carb", emoji: "🍜", nutrients: ["carbs", "b vitamins"], calories: 127, protein: 3, carbs: 25, fats: 0.5 },
      { name: "Konjac", category: "carb", emoji: "🌫️", nutrients: ["low calorie", "glucomannan fiber"], calories: 10, protein: 0.1, carbs: 3, fats: 0 },
      { name: "Bread", category: "carb", emoji: "🍞", nutrients: ["carbs", "fiber", "iron"], calories: 265, protein: 9, carbs: 49, fats: 3.2 },
      { name: "Potato", category: "carb", emoji: "🥔", nutrients: ["potassium", "vitamin C", "carbs"], calories: 77, protein: 2, carbs: 17, fats: 0.1 },
    ];

    ingredientData.forEach(ingredient => {
      this.createIngredient(ingredient);
    });

    // Seed recipes
    const recipeData: InsertRecipe[] = [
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

    recipeData.forEach(recipe => {
      this.createRecipe(recipe);
    });

    // Create default user profile
    this.createUserProfile({
      nutritionStyle: "balanced",
      dietaryRestrictions: [],
      macroGoals: { protein: 30, carbs: 40, fats: 30 }
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllIngredients(): Promise<Ingredient[]> {
    return Array.from(this.ingredients.values());
  }

  async getIngredientsByCategory(category: string): Promise<Ingredient[]> {
    return Array.from(this.ingredients.values()).filter(ingredient => ingredient.category === category);
  }

  async createIngredient(insertIngredient: InsertIngredient): Promise<Ingredient> {
    const id = this.currentIngredientId++;
    const ingredient: Ingredient = { ...insertIngredient, id };
    this.ingredients.set(id, ingredient);
    return ingredient;
  }

  async getAllRecipes(): Promise<Recipe[]> {
    return Array.from(this.recipes.values());
  }

  async getRecipeById(id: number): Promise<Recipe | undefined> {
    return this.recipes.get(id);
  }

  async getRecipesByIngredients(protein: string, veggie: string, carb: string): Promise<Recipe[]> {
    return Array.from(this.recipes.values()).filter(recipe => {
      const req = recipe.requiredIngredients;
      return req && req.protein === protein && req.veggie === veggie && req.carb === carb;
    });
  }

  async createRecipe(insertRecipe: InsertRecipe): Promise<Recipe> {
    const id = this.currentRecipeId++;
    const recipe: Recipe = { ...insertRecipe, id };
    this.recipes.set(id, recipe);
    return recipe;
  }

  async getUserProfile(): Promise<UserProfile | undefined> {
    return Array.from(this.userProfiles.values())[0];
  }

  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> {
    const id = this.currentProfileId++;
    const profile: UserProfile = { ...insertProfile, id };
    this.userProfiles.set(id, profile);
    return profile;
  }

  async updateUserProfile(updateProfile: Partial<UserProfile>): Promise<UserProfile> {
    const existing = Array.from(this.userProfiles.values())[0];
    if (!existing) {
      throw new Error("No user profile found");
    }
    const updated = { ...existing, ...updateProfile };
    this.userProfiles.set(updated.id, updated);
    return updated;
  }

  async getFavoriteRecipes(): Promise<FavoriteRecipe[]> {
    return Array.from(this.favoriteRecipes.values());
  }

  async addFavoriteRecipe(insertFavorite: InsertFavoriteRecipe): Promise<FavoriteRecipe> {
    const id = this.currentFavoriteId++;
    const favorite: FavoriteRecipe = { 
      ...insertFavorite, 
      id, 
      savedAt: new Date().toISOString() 
    };
    this.favoriteRecipes.set(id, favorite);
    return favorite;
  }

  async removeFavoriteRecipe(recipeId: number): Promise<boolean> {
    const favorites = Array.from(this.favoriteRecipes.entries());
    const favoriteEntry = favorites.find(([_, fav]) => fav.recipeId === recipeId);
    if (favoriteEntry) {
      this.favoriteRecipes.delete(favoriteEntry[0]);
      return true;
    }
    return false;
  }

  async isFavoriteRecipe(recipeId: number): Promise<boolean> {
    const favorites = Array.from(this.favoriteRecipes.values());
    return favorites.some(fav => fav.recipeId === recipeId);
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllIngredients(): Promise<Ingredient[]> {
    return await db.select().from(ingredients).orderBy(ingredients.category, ingredients.name);
  }

  async getIngredientsByCategory(category: string): Promise<Ingredient[]> {
    return await db.select().from(ingredients)
      .where(eq(ingredients.category, category))
      .orderBy(ingredients.name);
  }

  async createIngredient(insertIngredient: InsertIngredient): Promise<Ingredient> {
    const [ingredient] = await db
      .insert(ingredients)
      .values(insertIngredient)
      .returning();
    return ingredient;
  }

  async getAllRecipes(): Promise<Recipe[]> {
    return await db.select().from(recipes).orderBy(recipes.id);
  }

  async getRecipeById(id: number): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe || undefined;
  }

  async getRecipesByIngredients(protein: string, veggie: string, carb: string): Promise<Recipe[]> {
    // For dynamic recipes, we'll return empty array as they're generated on-demand via AI
    return [];
  }

  async createRecipe(insertRecipe: InsertRecipe): Promise<Recipe> {
    const [recipe] = await db
      .insert(recipes)
      .values(insertRecipe)
      .returning();
    return recipe;
  }

  async getUserProfile(): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).limit(1);
    return profile || undefined;
  }

  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> {
    const [profile] = await db
      .insert(userProfiles)
      .values(insertProfile)
      .returning();
    return profile;
  }

  async updateUserProfile(updateProfile: Partial<UserProfile>): Promise<UserProfile> {
    const existing = await this.getUserProfile();
    if (!existing) {
      throw new Error("No user profile found");
    }
    
    const [updated] = await db
      .update(userProfiles)
      .set(updateProfile)
      .where(eq(userProfiles.id, existing.id))
      .returning();
    return updated;
  }
  
  async getFavoriteRecipes(): Promise<FavoriteRecipe[]> {
    return await db.select().from(favoriteRecipes).orderBy(favoriteRecipes.savedAt);
  }

  async addFavoriteRecipe(insertFavorite: InsertFavoriteRecipe): Promise<FavoriteRecipe> {
    const [favorite] = await db
      .insert(favoriteRecipes)
      .values(insertFavorite)
      .returning();
    return favorite;
  }

  async removeFavoriteRecipe(recipeId: number): Promise<boolean> {
    const result = await db
      .delete(favoriteRecipes)
      .where(eq(favoriteRecipes.recipeId, recipeId));
    return (result.rowCount || 0) > 0;
  }

  async isFavoriteRecipe(recipeId: number): Promise<boolean> {
    const [favorite] = await db
      .select()
      .from(favoriteRecipes)
      .where(eq(favoriteRecipes.recipeId, recipeId))
      .limit(1);
    return !!favorite;
  }
}

export const storage = new DatabaseStorage();
