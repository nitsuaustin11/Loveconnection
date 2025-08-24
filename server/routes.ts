import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTestSessionSchema, updateTestSessionSchema, insertUserSchema, insertEmotionBubbleSchema, type Question, type TestResult, type User } from "@shared/schema";
import questionsData from "../attached_assets/human_needs_personality_test_unique_weights_1756051020264.json";
import emotionalResponseData from "../attached_assets/240 emotional responses_1756058133631.json";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // User Authentication Routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const user = await storage.createUser(userData);
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Registration failed" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Update failed" });
    }
  });

  // Emotional Response Routes
  app.get("/api/emotional-responses", async (req, res) => {
    try {
      // Transform the new data format to match expected structure
      const emotions = [
        { feeling: "Fear", desired: "Safety / Security" },
        { feeling: "Anger", desired: "Calm / Peace" },
        { feeling: "Sadness / Grief", desired: "Joy / Hope" },
        { feeling: "Shame", desired: "Acceptance / Understood" },
        { feeling: "Guilt", desired: "Forgiveness / Freedom" },
        { feeling: "Frustration", desired: "Clarity / Progress" },
        { feeling: "Loneliness", desired: "Connection / Loved" },
        { feeling: "Hopelessness", desired: "Confidence / Empowerment" }
      ];
      
      res.json({
        emotions,
        maps: emotionalResponseData
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to load emotional responses" });
    }
  });

  app.post("/api/emotional-responses/get-response", async (req, res) => {
    try {
      const { personalityType, emotion } = req.body;
      
      if (!personalityType || !emotion) {
        return res.status(400).json({ message: "Personality type and emotion are required" });
      }

      const mapping = emotionalResponseData[personalityType];
      if (!mapping) {
        return res.status(404).json({ message: "Personality type not found" });
      }

      const response = mapping.entries.find(entry => entry.feeling === emotion);
      if (!response) {
        return res.status(404).json({ message: "Emotional response not found" });
      }

      res.json(response);
    } catch (error) {
      res.status(500).json({ message: "Failed to get emotional response" });
    }
  });

  // Emotion Bubble Routes
  app.post("/api/emotion-bubbles", async (req, res) => {
    try {
      const bubbleData = insertEmotionBubbleSchema.parse(req.body);
      const bubble = await storage.createEmotionBubble(bubbleData);
      res.json(bubble);
    } catch (error) {
      res.status(400).json({ message: "Failed to create emotion bubble" });
    }
  });

  app.get("/api/emotion-bubbles/:userId", async (req, res) => {
    try {
      const bubbles = await storage.getEmotionBubbles(req.params.userId);
      res.json(bubbles);
    } catch (error) {
      res.status(500).json({ message: "Failed to get emotion bubbles" });
    }
  });

  app.patch("/api/emotion-bubbles/:id", async (req, res) => {
    try {
      const bubble = await storage.updateEmotionBubble(req.params.id, req.body);
      if (!bubble) {
        return res.status(404).json({ message: "Emotion bubble not found" });
      }
      res.json(bubble);
    } catch (error) {
      res.status(400).json({ message: "Failed to update emotion bubble" });
    }
  });

  // Partner Connection Routes
  app.post("/api/users/:id/connect-partner", async (req, res) => {
    try {
      const { partnerUsername } = req.body;
      const partner = await storage.getUserByUsername(partnerUsername);
      
      if (!partner) {
        return res.status(404).json({ message: "Partner not found" });
      }
      
      // Update both users to link them
      await storage.updateUser(req.params.id, { partnerId: partner.id });
      await storage.updateUser(partner.id, { partnerId: req.params.id });
      
      res.json({ message: "Partner connected successfully", partnerId: partner.id });
    } catch (error) {
      res.status(400).json({ message: "Failed to connect partner" });
    }
  });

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

      // If session has a userId, update user profile with personality type
      if (session.userId) {
        const primary = needsArray[0].name;
        const secondary = needsArray[1].name;
        
        // Create personality type code (e.g., "CV" for Certainty + Variety)
        const getTypeCode = (need: string) => {
          const codes: Record<string, string> = {
            "Certainty": "C",
            "Variety": "V", 
            "Significance": "S",
            "Love/Connection": "L",
            "Growth": "G",
            "Contribution": "Co"
          };
          return codes[need] || need.charAt(0);
        };
        
        const personalityType = getTypeCode(primary) + getTypeCode(secondary);
        
        await storage.updateUser(session.userId, {
          primaryNeed: primary,
          secondaryNeed: secondary,
          personalityType: personalityType,
          completedTestAt: new Date()
        });
      }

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
