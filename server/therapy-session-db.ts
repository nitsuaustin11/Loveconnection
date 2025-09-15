import { eq } from 'drizzle-orm';
import { db } from './db';
import { therapySessions } from '@shared/schema';
import type { TherapySession, InsertTherapySession, UpdateTherapySession } from '@shared/schema';

export class TherapySessionDB {
  async createTherapySession(session: InsertTherapySession): Promise<TherapySession> {
    const [created] = await db
      .insert(therapySessions)
      .values({
        sessionId: session.sessionId,
        userId: session.userId,
        emotion: session.emotion,
        userNeeds: session.userNeeds,
        emotionContext: session.emotionContext,
        messages: (session.messages || []) as Array<{sender: string, text: string, timestamp: Date}>,
        isPrivate: session.isPrivate !== undefined ? session.isPrivate : 1,
        status: session.status || "active",
        bubbleId: session.bubbleId || null,
      })
      .returning();
    
    return created;
  }

  async getTherapySession(sessionId: string): Promise<TherapySession | undefined> {
    const [session] = await db
      .select()
      .from(therapySessions)
      .where(eq(therapySessions.sessionId, sessionId))
      .limit(1);
    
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
    const updateData: any = {
      ...updates,
      updatedAt: new Date(),
    };
    
    // Ensure messages array is properly typed if provided
    if (updates.messages) {
      updateData.messages = updates.messages as Array<{sender: string, text: string, timestamp: Date}>;
    }
    
    const [updated] = await db
      .update(therapySessions)
      .set(updateData)
      .where(eq(therapySessions.sessionId, sessionId))
      .returning();
    
    return updated;
  }
}