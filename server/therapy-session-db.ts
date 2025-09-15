import { eq } from 'drizzle-orm';
import { getDb } from './db';
import { therapySessions } from '@shared/schema';
import type { TherapySession, InsertTherapySession, UpdateTherapySession } from '@shared/schema';

export class TherapySessionDB {
  async createTherapySession(session: InsertTherapySession): Promise<TherapySession> {
    const db = getDb();
    const [created] = await db
      .insert(therapySessions)
      .values({
        sessionId: session.sessionId,
        userId: session.userId,
        emotion: session.emotion,
        userNeeds: session.userNeeds,
        emotionContext: session.emotionContext,
        messages: (session.messages || []).map((msg: any) => ({
          sender: msg.sender,
          text: msg.text,
          timestamp: new Date(msg.timestamp).toISOString()
        })) as any,
        isPrivate: session.isPrivate !== undefined ? session.isPrivate : 1,
        status: session.status || "active",
        bubbleId: session.bubbleId || null,
      })
      .returning();
    
    // Convert timestamp strings back to Date objects
    return {
      ...created,
      messages: created.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }))
    };
  }

  async getTherapySession(sessionId: string): Promise<TherapySession | undefined> {
    const db = getDb();
    const [session] = await db
      .select()
      .from(therapySessions)
      .where(eq(therapySessions.sessionId, sessionId))
      .limit(1);
    
    if (!session) return undefined;
    
    // Convert timestamp strings back to Date objects
    return {
      ...session,
      messages: session.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }))
    };
  }

  async getTherapySessions(userId: string): Promise<TherapySession[]> {
    const db = getDb();
    const sessions = await db
      .select()
      .from(therapySessions)
      .where(eq(therapySessions.userId, userId))
      .orderBy(therapySessions.createdAt);
    
    // Convert timestamp strings back to Date objects for all sessions
    return sessions.map(session => ({
      ...session,
      messages: session.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }))
    }));
  }

  async updateTherapySession(sessionId: string, updates: UpdateTherapySession): Promise<TherapySession | undefined> {
    const db = getDb();
    const updateData: any = {
      ...updates,
      updatedAt: new Date(),
    };
    
    // Convert Date timestamps to ISO strings for JSON storage
    if (updates.messages) {
      updateData.messages = updates.messages.map((msg: any) => ({
        sender: msg.sender,
        text: msg.text,
        timestamp: new Date(msg.timestamp).toISOString()
      }));
    }
    
    const [updated] = await db
      .update(therapySessions)
      .set(updateData)
      .where(eq(therapySessions.sessionId, sessionId))
      .returning();
    
    if (!updated) return undefined;
    
    // Convert timestamp strings back to Date objects
    return {
      ...updated,
      messages: updated.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }))
    };
  }
}