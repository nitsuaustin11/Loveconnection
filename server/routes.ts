import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTestSessionSchema, updateTestSessionSchema, type Question, type TestResult } from "@shared/schema";
import questionsData from "../attached_assets/human_needs_personality_test_unique_weights_1756051020264.json";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all questions
  app.get("/api/questions", async (req, res) => {
    try {
      res.json(questionsData);
    } catch (error) {
      res.status(500).json({ message: "Failed to load questions" });
    }
  });

  // Create new test session
  app.post("/api/test-sessions", async (req, res) => {
    try {
      const sessionData = insertTestSessionSchema.parse(req.body);
      const session = await storage.createTestSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid session data" });
    }
  });

  // Get test session
  app.get("/api/test-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getTestSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Test session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to get test session" });
    }
  });

  // Update test session (save progress)
  app.patch("/api/test-sessions/:id", async (req, res) => {
    try {
      const updates = updateTestSessionSchema.parse(req.body);
      const session = await storage.updateTestSession(req.params.id, updates);
      if (!session) {
        return res.status(404).json({ message: "Test session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Calculate results for a completed test session
  app.post("/api/test-sessions/:id/results", async (req, res) => {
    try {
      const session = await storage.getTestSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Test session not found" });
      }

      if (!session.completed) {
        return res.status(400).json({ message: "Test session not completed" });
      }

      // Calculate results based on scores
      const scores = session.scores as Record<string, number>;
      const totalQuestions = questionsData.length;
      const maxPossibleScore = totalQuestions * 10 * 3; // max weight * max response

      const needsArray = Object.keys(scores).map(need => ({
        name: need,
        score: scores[need],
        percentage: Math.round((scores[need] / (maxPossibleScore * 0.3)) * 100) // Adjust for realistic percentages
      }));

      needsArray.sort((a, b) => b.score - a.score);

      const results: TestResult = {
        primary: needsArray[0],
        secondary: needsArray[1],
        all: needsArray
      };

      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate results" });
    }
  });

  // Delete test session
  app.delete("/api/test-sessions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTestSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Test session not found" });
      }
      res.json({ message: "Test session deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete test session" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
