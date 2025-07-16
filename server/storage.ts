import { 
  users, 
  ingredients, 
  recipes, 
  userProfiles,
  favoriteRecipes,
  type User, 
  type UpsertUser,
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
  // User operations for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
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

export class DatabaseStorage implements IStorage {
  // User operations for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Ingredient operations
  async getAllIngredients(): Promise<Ingredient[]> {
    return await db.select().from(ingredients);
  }

  async getIngredientsByCategory(category: string): Promise<Ingredient[]> {
    return await db.select().from(ingredients).where(eq(ingredients.category, category));
  }

  async createIngredient(insertIngredient: InsertIngredient): Promise<Ingredient> {
    const [ingredient] = await db
      .insert(ingredients)
      .values(insertIngredient)
      .returning();
    return ingredient;
  }

  // Recipe operations
  async getAllRecipes(): Promise<Recipe[]> {
    return await db.select().from(recipes);
  }

  async getRecipeById(id: number): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe;
  }

  async getRecipesByIngredients(protein: string, veggie: string, carb: string): Promise<Recipe[]> {
    // For now, return all recipes. This would need more complex filtering logic
    return await db.select().from(recipes);
  }

  async createRecipe(insertRecipe: InsertRecipe): Promise<Recipe> {
    const recipeData = {
      ...insertRecipe,
      ingredients: insertRecipe.ingredients ? insertRecipe.ingredients as { name: string; amount: string; category: string; }[] : [],
    };
    const [recipe] = await db
      .insert(recipes)
      .values([recipeData])
      .returning();
    return recipe;
  }

  // User profile operations
  async getUserProfile(): Promise<UserProfile | undefined> {
    // For now, just return the first profile (would need user context)
    const [profile] = await db.select().from(userProfiles).limit(1);
    return profile;
  }

  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> {
    const [profile] = await db
      .insert(userProfiles)
      .values(insertProfile)
      .returning();
    return profile;
  }

  async updateUserProfile(updateProfile: Partial<UserProfile>): Promise<UserProfile> {
    // For now, update the first profile (would need user context)
    const [profile] = await db
      .update(userProfiles)
      .set(updateProfile)
      .where(eq(userProfiles.id, 1)) // This should be user-specific
      .returning();
    return profile;
  }

  // Favorites operations
  async getFavoriteRecipes(): Promise<FavoriteRecipe[]> {
    return await db.select().from(favoriteRecipes);
  }

  async addFavoriteRecipe(insertFavorite: InsertFavoriteRecipe): Promise<FavoriteRecipe> {
    const favoriteData = {
      ...insertFavorite,
      ingredients: insertFavorite.ingredients ? insertFavorite.ingredients as { name: string; amount: string; category: string; }[] : [],
    };
    const [favorite] = await db
      .insert(favoriteRecipes)
      .values([favoriteData])
      .returning();
    return favorite;
  }

  async removeFavoriteRecipe(recipeId: number): Promise<boolean> {
    const result = await db
      .delete(favoriteRecipes)
      .where(eq(favoriteRecipes.recipeId, recipeId));
    return result.rowCount !== null && result.rowCount > 0;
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