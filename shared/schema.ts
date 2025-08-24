import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  primaryNeed: text("primary_need"),
  secondaryNeed: text("secondary_need"),
  personalityType: text("personality_type"), // e.g., "CV", "CS", etc.
  completedTestAt: timestamp("completed_test_at"),
});

export const testSessions = pgTable("test_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"), // Optional - for anonymous users
  responses: json("responses").$type<number[]>().notNull().default([]),
  scores: json("scores").$type<Record<string, number>>().notNull().default({}),
  currentQuestionIndex: integer("current_question_index").notNull().default(0),
  completed: integer("completed").notNull().default(0), // 0 = false, 1 = true
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTestSessionSchema = createInsertSchema(testSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateTestSessionSchema = insertTestSessionSchema.partial();

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type TestSession = typeof testSessions.$inferSelect;
export type InsertTestSession = z.infer<typeof insertTestSessionSchema>;
export type UpdateTestSession = z.infer<typeof updateTestSessionSchema>;

export const questionSchema = z.object({
  id: z.number(),
  question: z.string(),
  need: z.string(),
  weights: z.record(z.string(), z.number()),
});

export const testResultSchema = z.object({
  primary: z.object({
    name: z.string(),
    score: z.number(),
    percentage: z.number(),
  }),
  secondary: z.object({
    name: z.string(),
    score: z.number(),
    percentage: z.number(),
  }),
  all: z.array(z.object({
    name: z.string(),
    score: z.number(),
    percentage: z.number(),
  })),
});

export type Question = z.infer<typeof questionSchema>;
export type TestResult = z.infer<typeof testResultSchema>;

// Emotional Response Schema
export const emotionSchema = z.object({
  feeling: z.string(),
  desired: z.string(),
});

export const personalityEmotionMappingSchema = z.object({
  feeling: z.string(),
  desired: z.string(),
  message: z.string(),
});

export const personalityTypeSchema = z.object({
  primary: z.string(),
  secondary: z.string(),
  entries: z.array(personalityEmotionMappingSchema),
});

export const emotionalResponseSchema = z.object({
  emotions: z.array(emotionSchema),
  maps: z.record(z.string(), personalityTypeSchema),
});

export type Emotion = z.infer<typeof emotionSchema>;
export type PersonalityEmotionMapping = z.infer<typeof personalityEmotionMappingSchema>;
export type PersonalityType = z.infer<typeof personalityTypeSchema>;
export type EmotionalResponse = z.infer<typeof emotionalResponseSchema>;
