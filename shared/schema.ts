import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, integer, index, jsonb } from "drizzle-orm/pg-core";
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

// User storage table - updated for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`), // Will store Replit user ID
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  primaryNeed: text("primary_need"),
  secondaryNeed: text("secondary_need"),
  personalityType: text("personality_type"), // e.g., "CV", "CS", etc.
  completedTestAt: timestamp("completed_test_at"),
  partnerId: varchar("partner_id"), // Link to partner's user id
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

export const partnerRequests = pgTable("partner_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUserId: varchar("from_user_id").notNull(), // User who sent the request
  toUserId: varchar("to_user_id").notNull(), // User who will receive the request
  status: text("status").notNull().default("pending"), // pending, accepted, rejected
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  respondedAt: timestamp("responded_at"),
});

export const emotionBubbles = pgTable("emotion_bubbles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull(), // User who created the bubble
  receiverId: varchar("receiver_id").notNull(), // Partner who will receive it
  emotion: text("emotion").notNull(),
  // Context/Event fields
  emotionTiming: text("emotion_timing").notNull(), // When emotion started
  emotionIntensity: integer("emotion_intensity").notNull(), // 1-10 scale
  dailyEffects: json("daily_effects").$type<string[]>().notNull().default([]), // How it affects daily life
  eventDescription: text("event_description").notNull(), // Factual event description
  emotionTrigger: text("emotion_trigger").notNull(), // Specific trigger
  // Personal Reflection fields
  personalStory: text("personal_story").notNull(), // "What story am I telling myself..."
  constructiveExpression: text("constructive_expression").notNull(), // "Most constructive way..."
  // Partner Context
  partnerContribution: text("partner_contribution").notNull(), // "What did my partner do..."
  // Metadata
  informedMessage: text("informed_message").notNull(), // Message from JSON response
  status: text("status").notNull().default("pending"), // pending, viewed, resolved
  partnerEmotionCheck: json("partner_emotion_check"), // Partner's own emotion check before viewing
  chatRoomId: varchar("chat_room_id"), // For couple dialogue
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Chat messages table for persisting chat room messages
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").notNull(), // Chat room ID
  senderId: varchar("sender_id").notNull(), // User who sent the message
  senderName: text("sender_name").notNull(),
  text: text("text").notNull(),
  type: text("type").notNull().default("user"), // user, ai, system, therapist
  metadata: json("metadata"), // For AI analysis data
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Therapy sessions table for private therapist conversations
export const therapySessions = pgTable("therapy_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().unique(), // Unique session identifier
  userId: varchar("user_id").notNull(), // User in therapy
  emotion: text("emotion").notNull(),
  userNeeds: text("user_needs").notNull(),
  emotionContext: json("emotion_context"), // Full emotion form data
  messages: json("messages").$type<Array<{sender: string, text: string, timestamp: Date}>>().notNull().default([]),
  isPrivate: integer("is_private").notNull().default(1), // 1 = private, 0 = shared
  status: text("status").notNull().default("active"), // active, completed, archived
  bubbleId: varchar("bubble_id"), // Associated emotion bubble if sent
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertTestSessionSchema = createInsertSchema(testSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateTestSessionSchema = insertTestSessionSchema.partial();

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type TestSession = typeof testSessions.$inferSelect;
export type InsertTestSession = z.infer<typeof insertTestSessionSchema>;
export type UpdateTestSession = z.infer<typeof updateTestSessionSchema>;
export type EmotionBubble = typeof emotionBubbles.$inferSelect;

export const insertEmotionBubbleSchema = createInsertSchema(emotionBubbles).omit({
  id: true,
  createdAt: true,
});

export type InsertEmotionBubble = z.infer<typeof insertEmotionBubbleSchema>;

export const insertPartnerRequestSchema = createInsertSchema(partnerRequests).omit({
  id: true,
  createdAt: true,
  respondedAt: true,
});

export type PartnerRequest = typeof partnerRequests.$inferSelect;
export type InsertPartnerRequest = z.infer<typeof insertPartnerRequestSchema>;

// Chat message types
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

// Therapy session types
export const insertTherapySessionSchema = createInsertSchema(therapySessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type TherapySession = typeof therapySessions.$inferSelect;
export type InsertTherapySession = z.infer<typeof insertTherapySessionSchema>;
export type UpdateTherapySession = Partial<InsertTherapySession>;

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
