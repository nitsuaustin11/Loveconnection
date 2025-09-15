import { type User, type InsertUser, type TestSession, type InsertTestSession, type UpdateTestSession, type EmotionBubble, type InsertEmotionBubble, type PartnerRequest, type InsertPartnerRequest, type ChatMessage, type InsertChatMessage, type TherapySession, type InsertTherapySession, type UpdateTherapySession } from "@shared/schema";
import { randomUUID } from "crypto";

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
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(roomId: string): Promise<ChatMessage[]>;
  // Therapy session methods
  createTherapySession(session: InsertTherapySession): Promise<TherapySession>;
  getTherapySession(sessionId: string): Promise<TherapySession | undefined>;
  getTherapySessions(userId: string): Promise<TherapySession[]>;
  updateTherapySession(sessionId: string, updates: UpdateTherapySession): Promise<TherapySession | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private testSessions: Map<string, TestSession>;
  private emotionBubbles: Map<string, EmotionBubble>;
  private partnerRequests: Map<string, PartnerRequest>;
  private chatMessages: Map<string, ChatMessage>;
  private therapySessions: Map<string, TherapySession>;

  constructor() {
    this.users = new Map();
    this.testSessions = new Map();
    this.emotionBubbles = new Map();
    this.partnerRequests = new Map();
    this.chatMessages = new Map();
    this.therapySessions = new Map();
    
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
      partnerId: partnerUserId, // Connected to partner
      termsAccepted: 0, // Not yet accepted
      termsAcceptedAt: null,
      termsVersion: null,
      introHidden: 0, // Show intro by default
    };
    
    const partnerUser: User = {
      id: partnerUserId,
      username: "partner",
      password: "password123",
      primaryNeed: "Love/Connection",
      secondaryNeed: "Growth",
      personalityType: "LG",
      completedTestAt: new Date("2024-01-15T10:30:00Z"),
      partnerId: fakeUserId, // Connected to test user
      termsAccepted: 0, // Not yet accepted
      termsAcceptedAt: null,
      termsVersion: null,
      introHidden: 0, // Show intro by default
    };
    
    this.users.set(fakeUserId, fakeUser);
    this.users.set(partnerUserId, partnerUser);
    
    // Create test emotion bubble for dev mode
    if (process.env.NODE_ENV === 'development') {
      const testBubbleId = "test-bubble-123";
      const testBubble: EmotionBubble = {
        id: testBubbleId,
        senderId: fakeUserId,
        receiverId: partnerUserId,
        emotion: "Anxious",
        emotionTiming: "1hour",
        emotionIntensity: 7,
        dailyEffects: ["distracted", "energy", "sleep"],
        eventDescription: "Had a disagreement about household chores and feeling unheard",
        emotionTrigger: "Partner dismissed my concerns about cleanliness",
        personalStory: "I feel like my needs for order and certainty aren't being respected",
        constructiveExpression: "I'd like to have a calm discussion about dividing responsibilities",
        partnerContribution: "They seemed stressed from work and may not have realized how it affected me",
        informedMessage: "Your anxiety stems from your need for Certainty being challenged. This is a normal response when routines are disrupted.",
        status: "pending",
        partnerEmotionCheck: {
          emotion: "Frustrated",
          emotionTiming: "hours",
          emotionIntensity: 6,
          dailyEffects: ["irritable", "withdrawn"],
          eventDescription: "Felt criticized about not doing enough at home after a long work day",
          emotionTrigger: "Partner's comments about chores felt like an attack",
          personalStory: "I'm trying my best but feel like it's never enough",
          constructiveExpression: "I want to explain my perspective without it becoming an argument",
          partnerContribution: "They have valid concerns but the timing and approach hurt",
          informedMessage: "Your frustration connects to your need for Love/Connection - feeling criticized can threaten this core need."
        },
        chatRoomId: "room-" + testBubbleId,
        createdAt: new Date(),
      };
      this.emotionBubbles.set(testBubbleId, testBubble);
    }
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
      termsAccepted: 0,
      termsAcceptedAt: null,
      termsVersion: null,
      introHidden: 0,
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
      scores: insertSession.scores || {},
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
      id: existing.id,
      userId: updates.userId !== undefined ? updates.userId : existing.userId,
      responses: updates.responses !== undefined ? (updates.responses as number[]) : existing.responses,
      scores: updates.scores !== undefined ? updates.scores : existing.scores,
      currentQuestionIndex: updates.currentQuestionIndex !== undefined ? updates.currentQuestionIndex : existing.currentQuestionIndex,
      completed: updates.completed !== undefined ? updates.completed : existing.completed,
      createdAt: existing.createdAt,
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

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const chatMessage: ChatMessage = {
      id,
      ...message,
      type: message.type || "user",
      metadata: message.metadata || null,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, chatMessage);
    return chatMessage;
  }

  async getChatMessages(roomId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(msg => msg.roomId === roomId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createTherapySession(session: InsertTherapySession): Promise<TherapySession> {
    const id = randomUUID();
    const therapySession: TherapySession = {
      id,
      sessionId: session.sessionId,
      userId: session.userId,
      emotion: session.emotion,
      userNeeds: session.userNeeds,
      emotionContext: session.emotionContext || null,
      messages: (session.messages || []) as Array<{sender: string, text: string, timestamp: Date}>,
      isPrivate: session.isPrivate !== undefined ? session.isPrivate : 1,
      status: session.status || "active",
      bubbleId: session.bubbleId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.therapySessions.set(session.sessionId, therapySession);
    return therapySession;
  }

  async getTherapySession(sessionId: string): Promise<TherapySession | undefined> {
    return this.therapySessions.get(sessionId);
  }

  async getTherapySessions(userId: string): Promise<TherapySession[]> {
    return Array.from(this.therapySessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateTherapySession(sessionId: string, updates: UpdateTherapySession): Promise<TherapySession | undefined> {
    const session = this.therapySessions.get(sessionId);
    if (!session) return undefined;
    
    const updated: TherapySession = {
      ...session,
      ...updates,
      emotionContext: updates.emotionContext !== undefined ? updates.emotionContext : session.emotionContext,
      messages: updates.messages ? (updates.messages as Array<{sender: string, text: string, timestamp: Date}>) : session.messages,
      updatedAt: new Date(),
    };
    this.therapySessions.set(sessionId, updated);
    return updated;
  }
}

import { TherapySessionDB } from './therapy-session-db';

// Composite storage that uses database for therapy sessions and memory for everything else
class CompositeStorage implements IStorage {
  private memStorage: MemStorage;
  private therapyDB?: TherapySessionDB;

  constructor() {
    this.memStorage = new MemStorage();
    
    // Only initialize database storage if DATABASE_URL is available
    if (process.env.DATABASE_URL) {
      try {
        this.therapyDB = new TherapySessionDB();
      } catch (error) {
        console.error('Failed to initialize database storage, using memory only:', error);
        this.therapyDB = undefined;
      }
    }
  }

  // Delegate all non-therapy session methods to MemStorage
  async getUser(id: string): Promise<User | undefined> {
    return this.memStorage.getUser(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.memStorage.getUserByUsername(username);
  }

  async createUser(user: InsertUser): Promise<User> {
    return this.memStorage.createUser(user);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    return this.memStorage.updateUser(id, updates);
  }

  async createTestSession(session: InsertTestSession): Promise<TestSession> {
    return this.memStorage.createTestSession(session);
  }

  async getTestSession(id: string): Promise<TestSession | undefined> {
    return this.memStorage.getTestSession(id);
  }

  async updateTestSession(id: string, updates: UpdateTestSession): Promise<TestSession | undefined> {
    return this.memStorage.updateTestSession(id, updates);
  }

  async deleteTestSession(id: string): Promise<boolean> {
    return this.memStorage.deleteTestSession(id);
  }

  async createEmotionBubble(bubble: InsertEmotionBubble): Promise<EmotionBubble> {
    return this.memStorage.createEmotionBubble(bubble);
  }

  async getEmotionBubbles(userId: string): Promise<EmotionBubble[]> {
    return this.memStorage.getEmotionBubbles(userId);
  }

  async updateEmotionBubble(id: string, updates: Partial<EmotionBubble>): Promise<EmotionBubble | undefined> {
    return this.memStorage.updateEmotionBubble(id, updates);
  }

  async createPartnerRequest(request: InsertPartnerRequest): Promise<PartnerRequest> {
    return this.memStorage.createPartnerRequest(request);
  }

  async getPartnerRequests(userId: string): Promise<PartnerRequest[]> {
    return this.memStorage.getPartnerRequests(userId);
  }

  async updatePartnerRequest(id: string, updates: Partial<PartnerRequest>): Promise<PartnerRequest | undefined> {
    return this.memStorage.updatePartnerRequest(id, updates);
  }

  async getPartnerRequestByUsers(fromUserId: string, toUserId: string): Promise<PartnerRequest | undefined> {
    return this.memStorage.getPartnerRequestByUsers(fromUserId, toUserId);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    return this.memStorage.createChatMessage(message);
  }

  async getChatMessages(roomId: string): Promise<ChatMessage[]> {
    return this.memStorage.getChatMessages(roomId);
  }

  // Delegate therapy session methods to database if available, fallback to memory on errors
  async createTherapySession(session: InsertTherapySession): Promise<TherapySession> {
    if (this.therapyDB) {
      try {
        return await this.therapyDB.createTherapySession(session);
      } catch (error) {
        console.error('Database therapy session creation failed, falling back to memory:', error);
        return this.memStorage.createTherapySession(session);
      }
    }
    return this.memStorage.createTherapySession(session);
  }

  async getTherapySession(sessionId: string): Promise<TherapySession | undefined> {
    if (this.therapyDB) {
      try {
        return await this.therapyDB.getTherapySession(sessionId);
      } catch (error) {
        console.error('Database therapy session retrieval failed, falling back to memory:', error);
        return this.memStorage.getTherapySession(sessionId);
      }
    }
    return this.memStorage.getTherapySession(sessionId);
  }

  async getTherapySessions(userId: string): Promise<TherapySession[]> {
    if (this.therapyDB) {
      try {
        return await this.therapyDB.getTherapySessions(userId);
      } catch (error) {
        console.error('Database therapy sessions retrieval failed, falling back to memory:', error);
        return this.memStorage.getTherapySessions(userId);
      }
    }
    return this.memStorage.getTherapySessions(userId);
  }

  async updateTherapySession(sessionId: string, updates: UpdateTherapySession): Promise<TherapySession | undefined> {
    if (this.therapyDB) {
      try {
        return await this.therapyDB.updateTherapySession(sessionId, updates);
      } catch (error) {
        console.error('Database therapy session update failed, falling back to memory:', error);
        return this.memStorage.updateTherapySession(sessionId, updates);
      }
    }
    return this.memStorage.updateTherapySession(sessionId, updates);
  }
}

export const storage = new CompositeStorage();
