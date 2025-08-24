import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const testSessions = pgTable("test_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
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
