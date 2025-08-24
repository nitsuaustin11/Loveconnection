import { type User, type InsertUser, type TestSession, type InsertTestSession, type UpdateTestSession } from "@shared/schema";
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private testSessions: Map<string, TestSession>;

  constructor() {
    this.users = new Map();
    this.testSessions = new Map();
    
    // Create a pre-generated fake user for testing
    this.createFakeUser();
  }
  
  private createFakeUser() {
    const fakeUserId = "test-user-123";
    const fakeUser: User = {
      id: fakeUserId,
      username: "testuser",
      password: "password123",
      primaryNeed: "Certainty",
      secondaryNeed: "Variety",
      personalityType: "CV",
      completedTestAt: new Date("2024-01-15T10:30:00Z"),
    };
    
    this.users.set(fakeUserId, fakeUser);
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
      responses: [] as number[],
      scores: {} as Record<string, number>,
      currentQuestionIndex: 0,
      completed: 0,
      userId: null,
      ...insertSession,
      id,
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
      updatedAt: new Date(),
    };
    
    this.testSessions.set(id, updated);
    return updated;
  }

  async deleteTestSession(id: string): Promise<boolean> {
    return this.testSessions.delete(id);
  }
}

export const storage = new MemStorage();
