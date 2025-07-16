import { pgTable, text, serial, integer, boolean, json, varchar, timestamp, jsonb, index, bigint } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  id: bigint("id", { mode: "number" }).primaryKey(),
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
  recipeId: bigint("recipe_id", { mode: "number" }).notNull(),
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

export const insertUserSchema = createInsertSchema(users);
export const insertIngredientSchema = createInsertSchema(ingredients).omit({ id: true });
export const insertRecipeSchema = createInsertSchema(recipes);
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true });
export const insertFavoriteRecipeSchema = createInsertSchema(favoriteRecipes).omit({ id: true, savedAt: true });

export type UpsertUser = typeof users.$inferInsert;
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
