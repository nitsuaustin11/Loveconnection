import { db } from "./db";
import { 
  users, 
  testSessions, 
  emotionBubbles, 
  partnerRequests, 
  chatMessages, 
  therapySessions,
  type User, 
  type InsertUser,
  type UpsertUser, 
  type TestSession, 
  type InsertTestSession, 
  type UpdateTestSession, 
  type EmotionBubble, 
  type InsertEmotionBubble, 
  type PartnerRequest, 
  type InsertPartnerRequest,
  type ChatMessage,
  type InsertChatMessage,
  type TherapySession,
  type InsertTherapySession,
  type UpdateTherapySession
} from "@shared/schema";
import { eq, and, or } from "drizzle-orm";
import bcrypt from "bcrypt";
import { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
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

  // Legacy operations - not used with Replit Auth
  async getUserByUsername(username: string): Promise<User | undefined> {
    // Not used with Replit Auth
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Not used with Replit Auth
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    // If password is being updated, hash it
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createTestSession(session: InsertTestSession): Promise<TestSession> {
    const [testSession] = await db
      .insert(testSessions)
      .values(session)
      .returning();
    return testSession;
  }

  async getTestSession(id: string): Promise<TestSession | undefined> {
    const [session] = await db
      .select()
      .from(testSessions)
      .where(eq(testSessions.id, id));
    return session;
  }

  async updateTestSession(id: string, updates: UpdateTestSession): Promise<TestSession | undefined> {
    const [session] = await db
      .update(testSessions)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(testSessions.id, id))
      .returning();
    return session;
  }

  async deleteTestSession(id: string): Promise<boolean> {
    const result = await db
      .delete(testSessions)
      .where(eq(testSessions.id, id));
    return true;
  }

  async createEmotionBubble(bubble: InsertEmotionBubble): Promise<EmotionBubble> {
    const [emotionBubble] = await db
      .insert(emotionBubbles)
      .values(bubble)
      .returning();
    return emotionBubble;
  }

  async getEmotionBubbles(userId: string): Promise<EmotionBubble[]> {
    const bubbles = await db
      .select()
      .from(emotionBubbles)
      .where(
        or(
          eq(emotionBubbles.senderId, userId),
          eq(emotionBubbles.receiverId, userId)
        )
      )
      .orderBy(emotionBubbles.createdAt);
    return bubbles;
  }

  async updateEmotionBubble(id: string, updates: Partial<EmotionBubble>): Promise<EmotionBubble | undefined> {
    const [bubble] = await db
      .update(emotionBubbles)
      .set(updates)
      .where(eq(emotionBubbles.id, id))
      .returning();
    return bubble;
  }

  async createPartnerRequest(request: InsertPartnerRequest): Promise<PartnerRequest> {
    const [partnerRequest] = await db
      .insert(partnerRequests)
      .values(request)
      .returning();
    return partnerRequest;
  }

  async getPartnerRequests(userId: string): Promise<PartnerRequest[]> {
    const requests = await db
      .select()
      .from(partnerRequests)
      .where(
        or(
          eq(partnerRequests.fromUserId, userId),
          eq(partnerRequests.toUserId, userId)
        )
      )
      .orderBy(partnerRequests.createdAt);
    return requests;
  }

  async updatePartnerRequest(id: string, updates: Partial<PartnerRequest>): Promise<PartnerRequest | undefined> {
    const [request] = await db
      .update(partnerRequests)
      .set({
        ...updates,
        respondedAt: updates.status === 'accepted' || updates.status === 'rejected' ? new Date() : undefined,
      })
      .where(eq(partnerRequests.id, id))
      .returning();
    return request;
  }

  async getPartnerRequestByUsers(fromUserId: string, toUserId: string): Promise<PartnerRequest | undefined> {
    const [request] = await db
      .select()
      .from(partnerRequests)
      .where(
        and(
          eq(partnerRequests.fromUserId, fromUserId),
          eq(partnerRequests.toUserId, toUserId)
        )
      );
    return request;
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [chatMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return chatMessage;
  }

  async getChatMessages(roomId: string): Promise<ChatMessage[]> {
    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.roomId, roomId))
      .orderBy(chatMessages.createdAt);
    return messages;
  }

  async createTherapySession(session: InsertTherapySession): Promise<TherapySession> {
    const [therapySession] = await db
      .insert(therapySessions)
      .values(session)
      .returning();
    return therapySession;
  }

  async getTherapySession(sessionId: string): Promise<TherapySession | undefined> {
    const [session] = await db
      .select()
      .from(therapySessions)
      .where(eq(therapySessions.sessionId, sessionId));
    return session;
  }

  async getTherapySessions(userId: string): Promise<TherapySession[]> {
    const sessions = await db
      .select()
      .from(therapySessions)
      .where(eq(therapySessions.userId, userId))
      .orderBy(therapySessions.createdAt);
    return sessions;
  }

  async updateTherapySession(sessionId: string, updates: UpdateTherapySession): Promise<TherapySession | undefined> {
    const [session] = await db
      .update(therapySessions)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(therapySessions.sessionId, sessionId))
      .returning();
    return session;
  }
}