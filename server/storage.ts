import { type User, type InsertUser, type TestSession, type InsertTestSession, type UpdateTestSession, type EmotionBubble, type InsertEmotionBubble, type PartnerRequest, type InsertPartnerRequest, users, testSessions, emotionBubbles, partnerRequests } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, or, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  createTestSession(session: InsertTestSession): Promise<TestSession>;
  getTestSession(id: string): Promise<TestSession | undefined>;
  updateTestSession(id: string, updates: UpdateTestSession): Promise<TestSession | undefined>;
  deleteTestSession(id: string): Promise<boolean>;
  createEmotionBubble(bubble: InsertEmotionBubble): Promise<EmotionBubble>;
  getEmotionBubbles(userId: string): Promise<EmotionBubble[]>;
  updateEmotionBubble(id: string, updates: Partial<EmotionBubble>): Promise<EmotionBubble | undefined>;
  createPartnerRequest(request: InsertPartnerRequest): Promise<PartnerRequest>;
  getPartnerRequests(userId: string): Promise<PartnerRequest[]>;
  updatePartnerRequest(id: string, updates: Partial<PartnerRequest>): Promise<PartnerRequest | undefined>;
  getPartnerRequestByUsers(fromUserId: string, toUserId: string): Promise<PartnerRequest | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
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

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return updated || undefined;
  }

  async createTestSession(insertSession: InsertTestSession): Promise<TestSession> {
    const [session] = await db
      .insert(testSessions)
      .values({
        ...insertSession,
        responses: (insertSession.responses || []) as number[],
        scores: (insertSession.scores || {}) as Record<string, number>,
        currentQuestionIndex: insertSession.currentQuestionIndex || 0,
        completed: insertSession.completed || 0,
        userId: insertSession.userId || null
      })
      .returning();
    return session;
  }

  async getTestSession(id: string): Promise<TestSession | undefined> {
    const [session] = await db.select().from(testSessions).where(eq(testSessions.id, id));
    return session || undefined;
  }

  async updateTestSession(id: string, updates: UpdateTestSession): Promise<TestSession | undefined> {
    const updateData: any = {
      ...updates,
      updatedAt: new Date(),
    };
    
    // Ensure arrays are properly formatted
    if (updates.responses) {
      updateData.responses = updates.responses;
    }
    if (updates.scores) {
      updateData.scores = updates.scores;
    }
    
    const [updated] = await db
      .update(testSessions)
      .set(updateData)
      .where(eq(testSessions.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteTestSession(id: string): Promise<boolean> {
    const result = await db
      .delete(testSessions)
      .where(eq(testSessions.id, id))
      .returning();
    return result.length > 0;
  }

  async createEmotionBubble(insertBubble: InsertEmotionBubble): Promise<EmotionBubble> {
    const [bubble] = await db
      .insert(emotionBubbles)
      .values({
        ...insertBubble,
        dailyEffects: (insertBubble.dailyEffects || []) as string[],
        status: insertBubble.status || "pending",
        partnerEmotionCheck: insertBubble.partnerEmotionCheck || null
      })
      .returning();
    return bubble;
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
      );
    return bubbles;
  }

  async updateEmotionBubble(id: string, updates: Partial<EmotionBubble>): Promise<EmotionBubble | undefined> {
    const [updated] = await db
      .update(emotionBubbles)
      .set(updates)
      .where(eq(emotionBubbles.id, id))
      .returning();
    return updated || undefined;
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
      );
    return requests;
  }

  async updatePartnerRequest(id: string, updates: Partial<PartnerRequest>): Promise<PartnerRequest | undefined> {
    const [updated] = await db
      .update(partnerRequests)
      .set(updates)
      .where(eq(partnerRequests.id, id))
      .returning();
    return updated || undefined;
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
    return request || undefined;
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private testSessions: Map<string, TestSession>;
  private emotionBubbles: Map<string, EmotionBubble>;
  private partnerRequests: Map<string, PartnerRequest>;

  constructor() {
    this.users = new Map();
    this.testSessions = new Map();
    this.emotionBubbles = new Map();
    this.partnerRequests = new Map();
    
    // Create a pre-generated fake user for testing
    this.createFakeUser();
  }
  
  private createFakeUser() {
    const fakeUserId = "test-user-123";
    const partnerUserId = "partner-user-456";
    
    const fakeUser: User = {
      id: fakeUserId,
      username: "testuser",
      password: "password123",
      primaryNeed: "Certainty",
      secondaryNeed: "Variety",
      personalityType: "CV",
      completedTestAt: new Date("2024-01-15T10:30:00Z"),
      partnerId: null, // Not connected by default
    };
    
    const partnerUser: User = {
      id: partnerUserId,
      username: "partner",
      password: "password123",
      primaryNeed: "Love/Connection",
      secondaryNeed: "Growth",
      personalityType: "LG",
      completedTestAt: new Date("2024-01-15T10:30:00Z"),
      partnerId: null, // Not connected by default
    };
    
    this.users.set(fakeUserId, fakeUser);
    this.users.set(partnerUserId, partnerUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      primaryNeed: null,
      secondaryNeed: null,
      personalityType: null,
      completedTestAt: null,
      partnerId: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: User = {
      ...existing,
      ...updates,
    };
    
    this.users.set(id, updated);
    return updated;
  }

  async createTestSession(insertSession: InsertTestSession): Promise<TestSession> {
    const id = randomUUID();
    const now = new Date();
    const session: TestSession = {
      id,
      userId: insertSession.userId || null,
      responses: (insertSession.responses || []) as number[],
      scores: (insertSession.scores || {}) as Record<string, number>,
      currentQuestionIndex: insertSession.currentQuestionIndex || 0,
      completed: insertSession.completed || 0,
      createdAt: now,
      updatedAt: now,
    };
    this.testSessions.set(id, session);
    return session;
  }

  async getTestSession(id: string): Promise<TestSession | undefined> {
    return this.testSessions.get(id);
  }

  async updateTestSession(id: string, updates: UpdateTestSession): Promise<TestSession | undefined> {
    const existing = this.testSessions.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: TestSession = {
      ...existing,
      ...updates,
      responses: updates.responses ? (updates.responses as number[]) : existing.responses,
      scores: updates.scores ? (updates.scores as Record<string, number>) : existing.scores,
      updatedAt: new Date(),
    };
    
    this.testSessions.set(id, updated);
    return updated;
  }

  async deleteTestSession(id: string): Promise<boolean> {
    return this.testSessions.delete(id);
  }

  async createEmotionBubble(insertBubble: InsertEmotionBubble): Promise<EmotionBubble> {
    const id = randomUUID();
    const now = new Date();
    const bubble: EmotionBubble = {
      id,
      senderId: insertBubble.senderId,
      receiverId: insertBubble.receiverId,
      emotion: insertBubble.emotion,
      emotionTiming: insertBubble.emotionTiming,
      emotionIntensity: insertBubble.emotionIntensity,
      dailyEffects: (insertBubble.dailyEffects || []) as string[],
      eventDescription: insertBubble.eventDescription,
      emotionTrigger: insertBubble.emotionTrigger,
      personalStory: insertBubble.personalStory,
      constructiveExpression: insertBubble.constructiveExpression,
      partnerContribution: insertBubble.partnerContribution,
      informedMessage: insertBubble.informedMessage,
      status: insertBubble.status || "pending",
      partnerEmotionCheck: insertBubble.partnerEmotionCheck || null,
      chatRoomId: insertBubble.chatRoomId || null,
      createdAt: now,
    };
    this.emotionBubbles.set(id, bubble);
    return bubble;
  }

  async getEmotionBubbles(userId: string): Promise<EmotionBubble[]> {
    return Array.from(this.emotionBubbles.values()).filter(
      bubble => bubble.senderId === userId || bubble.receiverId === userId
    );
  }

  async updateEmotionBubble(id: string, updates: Partial<EmotionBubble>): Promise<EmotionBubble | undefined> {
    const existing = this.emotionBubbles.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: EmotionBubble = {
      ...existing,
      ...updates,
    };
    
    this.emotionBubbles.set(id, updated);
    return updated;
  }

  async createPartnerRequest(request: InsertPartnerRequest): Promise<PartnerRequest> {
    const id = randomUUID();
    const partnerRequest: PartnerRequest = {
      id,
      ...request,
      status: request.status || "pending",
      createdAt: new Date(),
      respondedAt: null,
    };
    this.partnerRequests.set(id, partnerRequest);
    return partnerRequest;
  }

  async getPartnerRequests(userId: string): Promise<PartnerRequest[]> {
    return Array.from(this.partnerRequests.values()).filter(
      request => request.toUserId === userId || request.fromUserId === userId
    );
  }

  async updatePartnerRequest(id: string, updates: Partial<PartnerRequest>): Promise<PartnerRequest | undefined> {
    const existing = this.partnerRequests.get(id);
    if (!existing) {
      return undefined;
    }

    const updated: PartnerRequest = {
      ...existing,
      ...updates,
    };
    
    this.partnerRequests.set(id, updated);
    return updated;
  }

  async getPartnerRequestByUsers(fromUserId: string, toUserId: string): Promise<PartnerRequest | undefined> {
    return Array.from(this.partnerRequests.values()).find(
      request => request.fromUserId === fromUserId && request.toUserId === toUserId
    );
  }
}

// Use DatabaseStorage for production
export const storage = new DatabaseStorage();