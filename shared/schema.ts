import { pgTable, text, serial, integer, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  nutritionStyle: text("nutrition_style").notNull().default("balanced"),
  dietaryRestrictions: text("dietary_restrictions").array().default([]),
  macroGoals: json("macro_goals").$type<{
    protein: number;
    carbs: number;
    fats: number;
  }>().default({ protein: 30, carbs: 40, fats: 30 }),
});

export const ingredients = pgTable("ingredients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'protein', 'veggie', 'carb'
  emoji: text("emoji").notNull(),
  nutrients: text("nutrients").array().default([]),
  calories: integer("calories").default(0),
  protein: integer("protein").default(0),
  carbs: integer("carbs").default(0),
  fats: integer("fats").default(0),
});

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  cookingTime: integer("cooking_time").default(30),
  servings: integer("servings").default(4),
  calories: integer("calories").default(0),
  protein: integer("protein").default(0),
  carbs: integer("carbs").default(0),
  fats: integer("fats").default(0),
  fiber: integer("fiber").default(0),
  ingredients: json("ingredients").$type<Array<{
    name: string;
    amount: string;
    category: string;
  }>>().default([]),
  instructions: text("instructions").array().default([]),
  cookingTips: text("cooking_tips"),
  requiredIngredients: json("required_ingredients").$type<{
    protein: string;
    veggie: string;
    carb: string;
  }>(),
  source: json("source").$type<{
    label: string;
    url: string;
  }>(),
});

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  nutritionStyle: text("nutrition_style").notNull().default("balanced"),
  dietaryRestrictions: text("dietary_restrictions").array().default([]),
  macroGoals: json("macro_goals").$type<{
    protein: number;
    carbs: number;
    fats: number;
  }>().default({ protein: 30, carbs: 40, fats: 30 }),
});

export const favoriteRecipes = pgTable("favorite_recipes", {
  id: serial("id").primaryKey(),
  recipeId: integer("recipe_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  cookingTime: integer("cooking_time").default(30),
  servings: integer("servings").default(4),
  calories: integer("calories").default(0),
  protein: integer("protein").default(0),
  carbs: integer("carbs").default(0),
  fats: integer("fats").default(0),
  fiber: integer("fiber").default(0),
  ingredients: json("ingredients").$type<Array<{
    name: string;
    amount: string;
    category: string;
  }>>().default([]),
  instructions: text("instructions").array().default([]),
  cookingTips: text("cooking_tips"),
  requiredIngredients: json("required_ingredients").$type<{
    protein: string;
    veggie: string;
    carb: string;
  }>(),
  source: json("source").$type<{
    label: string;
    url: string;
  }>(),
  savedAt: text("saved_at").notNull().default("now()"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertIngredientSchema = createInsertSchema(ingredients).omit({ id: true });
export const insertRecipeSchema = createInsertSchema(recipes).omit({ id: true });
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true });
export const insertFavoriteRecipeSchema = createInsertSchema(favoriteRecipes).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = z.infer<typeof insertIngredientSchema>;
export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type FavoriteRecipe = typeof favoriteRecipes.$inferSelect;
export type InsertFavoriteRecipe = z.infer<typeof insertFavoriteRecipeSchema>;
