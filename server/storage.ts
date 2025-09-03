import { type User, type InsertUser, type UpsertUser, type TestSession, type InsertTestSession, type UpdateTestSession, type EmotionBubble, type InsertEmotionBubble, type PartnerRequest, type InsertPartnerRequest, type ChatMessage, type InsertChatMessage, type TherapySession, type InsertTherapySession, type UpdateTherapySession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  // Legacy operations (kept for backward compatibility)
  getUserByUsername?(username: string): Promise<User | undefined>;
  createUser?(user: InsertUser): Promise<User>;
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
    
    // Only create fake users in development with username/password auth
    if (process.env.NODE_ENV === 'development' && !process.env.REPLIT_DOMAINS) {
      this.createFakeUser();
    }
  }
  
  private createFakeUser() {
    const testUser1Id = "test-user-1";
    const testUser2Id = "test-user-2";
    
    const testUser1: User = {
      id: testUser1Id,
      email: "testuser1@example.com",
      firstName: "Test",
      lastName: "User One",
      profileImageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=testuser1",
      primaryNeed: "Certainty",
      secondaryNeed: "Variety",
      personalityType: "CV",
      completedTestAt: new Date("2024-01-15T10:30:00Z"),
      partnerId: testUser2Id, // Connected to testuser2
      createdAt: new Date("2024-01-15T10:30:00Z"),
      updatedAt: new Date("2024-01-15T10:30:00Z"),
    };
    
    const testUser2: User = {
      id: testUser2Id,
      email: "testuser2@example.com",
      firstName: "Test",
      lastName: "User Two",
      profileImageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=testuser2",
      primaryNeed: "Love/Connection",
      secondaryNeed: "Growth",
      personalityType: "LG",
      completedTestAt: new Date("2024-01-15T10:30:00Z"),
      partnerId: testUser1Id, // Connected to testuser1
      createdAt: new Date("2024-01-15T10:30:00Z"),
      updatedAt: new Date("2024-01-15T10:30:00Z"),
    };
    
    this.users.set(testUser1Id, testUser1);
    this.users.set(testUser2Id, testUser2);
    
    // Create test emotion bubbles and chat messages for dev mode
    if (process.env.NODE_ENV === 'development') {
      // Test Bubble 1: Active conversation between test users
      const testBubbleId1 = "test-bubble-123";
      const testBubble1: EmotionBubble = {
        id: testBubbleId1,
        senderId: testUser1Id,
        receiverId: testUser2Id,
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
        chatRoomId: "room-" + testBubbleId1,
        createdAt: new Date(Date.now() - 3600000), // 1 hour ago
      };
      this.emotionBubbles.set(testBubbleId1, testBubble1);

      // Test Bubble 2: testuser2 initiated, viewed
      const testBubbleId2 = "test-bubble-456";
      const testBubble2: EmotionBubble = {
        id: testBubbleId2,
        senderId: testUser2Id,
        receiverId: testUser1Id,
        emotion: "Sad",
        emotionTiming: "2hours",
        emotionIntensity: 8,
        dailyEffects: ["tearful", "isolated", "unmotivated"],
        eventDescription: "Feeling disconnected and lonely in our relationship",
        emotionTrigger: "We haven't had quality time together in weeks",
        personalStory: "I miss the deep connection we used to have and feel like we're drifting apart",
        constructiveExpression: "I'd love to plan a date night just for us to reconnect",
        partnerContribution: "Both of us have been busy but I know you care about us too",
        informedMessage: "Your sadness reflects your core need for Love/Connection requiring attention.",
        status: "viewed",
        partnerEmotionCheck: {
          emotion: "Guilty",
          emotionTiming: "days",
          emotionIntensity: 5,
          dailyEffects: ["distracted", "restless"],
          eventDescription: "Realized I've been neglecting our relationship for work",
          emotionTrigger: "Your message made me see how distant I've been",
          personalStory: "I've been so focused on providing that I forgot about connecting",
          constructiveExpression: "I want to make time for us and show you how much you matter",
          partnerContribution: "You've been patient with my work stress",
          informedMessage: "Your guilt shows awareness - use it to create positive change."
        },
        chatRoomId: "room-" + testBubbleId2,
        createdAt: new Date(Date.now() - 7200000), // 2 hours ago
      };
      this.emotionBubbles.set(testBubbleId2, testBubble2);

      // Test Bubble 3: Completed/resolved
      const testBubbleId3 = "test-bubble-789";
      const testBubble3: EmotionBubble = {
        id: testBubbleId3,
        senderId: testUser1Id,
        receiverId: testUser2Id,
        emotion: "Overwhelmed",
        emotionTiming: "1day",
        emotionIntensity: 9,
        dailyEffects: ["exhausted", "scattered", "anxious"],
        eventDescription: "Too many responsibilities and feeling like I'm failing at everything",
        emotionTrigger: "Work deadlines, family obligations, and home tasks all piling up",
        personalStory: "I feel like I can't catch my breath and everything is urgent",
        constructiveExpression: "I need help prioritizing and maybe letting go of some things",
        partnerContribution: "You've offered to help but I've been too stubborn to accept",
        informedMessage: "Overwhelm often signals a need to reassess boundaries and priorities.",
        status: "completed",
        partnerEmotionCheck: {
          emotion: "Concerned",
          emotionTiming: "hours",
          emotionIntensity: 7,
          dailyEffects: ["worried", "protective"],
          eventDescription: "Worried about your stress levels and want to help",
          emotionTrigger: "Seeing you struggle and not taking care of yourself",
          personalStory: "I want to support you but don't know how without adding pressure",
          constructiveExpression: "Let me take some things off your plate - we're a team",
          partnerContribution: "You always try to handle everything alone",
          informedMessage: "Your concern shows love - express it through action."
        },
        chatRoomId: "room-" + testBubbleId3,
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
      };
      this.emotionBubbles.set(testBubbleId3, testBubble3);

      // Add test chat messages for the first bubble
      const roomId1 = "room-" + testBubbleId1;
      const chatMessages = [
        {
          id: "msg-1",
          roomId: roomId1,
          senderId: testUser1Id,
          senderName: "Test User One",
          message: "I really need to talk about what happened earlier",
          timestamp: new Date(Date.now() - 3000000),
          isAI: false
        },
        {
          id: "msg-2",
          roomId: roomId1,
          senderId: testUser2Id,
          senderName: "Test User Two",
          message: "I'm here. I know things got heated but I want to understand",
          timestamp: new Date(Date.now() - 2900000),
          isAI: false
        },
        {
          id: "msg-3",
          roomId: roomId1,
          senderId: "ai-therapist",
          senderName: "Therapist",
          message: "I see both of you are feeling stressed. Let's start by acknowledging each other's emotions. Test User One, you're feeling anxious about household responsibilities. Test User Two, you're feeling frustrated after a long day. Both feelings are valid.",
          timestamp: new Date(Date.now() - 2800000),
          isAI: true
        },
        {
          id: "msg-4",
          roomId: roomId1,
          senderId: testUser1Id,
          senderName: "Test User One",
          message: "Thank you for acknowledging that. I just feel like my need for order isn't being respected",
          timestamp: new Date(Date.now() - 2700000),
          isAI: false
        },
        {
          id: "msg-5",
          roomId: roomId1,
          senderId: testUser2Id,
          senderName: "Test User Two",
          message: "I didn't realize it affected you so much. I've been overwhelmed with work",
          timestamp: new Date(Date.now() - 2600000),
          isAI: false
        }
      ];

      chatMessages.forEach(msg => {
        this.chatMessages.set(msg.id, msg as ChatMessage);
      });

      // Add test chat messages for the second bubble
      const roomId2 = "room-" + testBubbleId2;
      const chatMessages2 = [
        {
          id: "msg-6",
          roomId: roomId2,
          senderId: testUser2Id,
          senderName: "Test User Two",
          message: "I've been feeling really disconnected lately",
          timestamp: new Date(Date.now() - 7000000),
          isAI: false
        },
        {
          id: "msg-7",
          roomId: roomId2,
          senderId: testUser1Id,
          senderName: "Test User One",
          message: "I'm so sorry. I didn't realize how distant I've been",
          timestamp: new Date(Date.now() - 6900000),
          isAI: false
        },
        {
          id: "msg-8",
          roomId: roomId2,
          senderId: "ai-therapist",
          senderName: "Therapist",
          message: "It takes courage to express vulnerability about feeling disconnected. This is an opportunity to rebuild your connection. What specific actions could help you both feel closer?",
          timestamp: new Date(Date.now() - 6800000),
          isAI: true
        },
        {
          id: "msg-9",
          roomId: roomId2,
          senderId: testUser2Id,
          senderName: "Test User Two",
          message: "Maybe we could have a weekly date night? No phones, just us?",
          timestamp: new Date(Date.now() - 6700000),
          isAI: false
        },
        {
          id: "msg-10",
          roomId: roomId2,
          senderId: testUser1Id,
          senderName: "Test User One",
          message: "Yes! Let's start this Friday. I'll plan something special",
          timestamp: new Date(Date.now() - 6600000),
          isAI: false
        }
      ];

      chatMessages2.forEach(msg => {
        this.chatMessages.set(msg.id, msg as ChatMessage);
      });
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existing = await this.getUser(userData.id!);
    if (existing) {
      const updated = {
        ...existing,
        ...userData,
        updatedAt: new Date()
      };
      this.users.set(userData.id!, updated as User);
      return updated as User;
    } else {
      const user: User = {
        id: userData.id!,
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        primaryNeed: null,
        secondaryNeed: null,
        personalityType: null,
        completedTestAt: null,
        partnerId: null,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.users.set(user.id, user);
      return user;
    }
  }

  // Legacy methods - kept for backward compatibility
  async getUserByUsername(username: string): Promise<User | undefined> {
    // Not used with Replit Auth
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Not used with Replit Auth
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      email: null,
      firstName: null,
      lastName: null,
      profileImageUrl: null,
      primaryNeed: null,
      secondaryNeed: null,
      personalityType: null,
      completedTestAt: null,
      partnerId: null,
      createdAt: new Date(),
      updatedAt: new Date()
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
      responses: insertSession.responses || [],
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
      responses: updates.responses !== undefined ? updates.responses : existing.responses,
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
      dailyEffects: insertBubble.dailyEffects || [],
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
      ...session,
      messages: session.messages || [],
      isPrivate: session.isPrivate !== undefined ? session.isPrivate : 1,
      status: session.status || "active",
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
    
    const updated = {
      ...session,
      ...updates,
      updatedAt: new Date(),
    };
    this.therapySessions.set(sessionId, updated);
    return updated;
  }
}

// Use database storage in production, memory storage in development
let storageInstance: IStorage;

if (process.env.NODE_ENV === 'production') {
  // Dynamically import DatabaseStorage for production
  const { DatabaseStorage } = require('./database-storage');
  storageInstance = new DatabaseStorage();
  console.log('[Storage] Using DatabaseStorage for production');
} else {
  // Use MemStorage for development
  storageInstance = new MemStorage();
  console.log('[Storage] Using MemStorage for development');
}

export const storage = storageInstance;
