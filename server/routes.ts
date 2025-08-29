import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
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

      const mapping = (emotionalResponseData as any)[personalityType];
      if (!mapping) {
        return res.status(404).json({ message: "Personality type not found" });
      }

      const response = mapping.entries.find((entry: any) => entry.feeling === emotion);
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
      
      // Generate a chat room ID for this bubble
      const chatRoomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const bubbleWithRoom = {
        ...bubbleData,
        chatRoomId,
        status: 'pending'
      };
      
      const bubble = await storage.createEmotionBubble(bubbleWithRoom);
      res.json(bubble);
    } catch (error) {
      console.error("Error creating emotion bubble:", error);
      res.status(400).json({ message: "Failed to create emotion bubble" });
    }
  });

  app.get("/api/emotion-bubbles/:userId", async (req, res) => {
    try {
      const bubbles = await storage.getEmotionBubbles(req.params.userId);
      // Add sender and receiver names
      const enrichedBubbles = await Promise.all(bubbles.map(async bubble => {
        const sender = await storage.getUser(bubble.senderId);
        const receiver = await storage.getUser(bubble.receiverId);
        return {
          ...bubble,
          senderName: sender?.username,
          receiverName: receiver?.username
        };
      }));
      res.json(enrichedBubbles);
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
  
  // WebSocket server for chat rooms
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Track chat rooms and connections
  const chatRooms = new Map<string, Set<WebSocket>>();
  const userConnections = new Map<WebSocket, { userId: string; username: string; roomId: string }>();
  
  wss.on('connection', (ws) => {
    console.log('New WebSocket connection');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'join') {
          // Join a chat room
          const { roomId, userId, username } = data;
          
          // Store user info
          userConnections.set(ws, { userId, username, roomId });
          
          // Add to room
          if (!chatRooms.has(roomId)) {
            chatRooms.set(roomId, new Set());
          }
          chatRooms.get(roomId)!.add(ws);
          
          console.log(`User ${username} joined room ${roomId}`);
          
          // Notify others in room
          const joinMessage = {
            type: 'system',
            text: `${username} joined the chat`,
            timestamp: new Date()
          };
          
          chatRooms.get(roomId)!.forEach(client => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify(joinMessage));
            }
          });
        } else if (data.type === 'message') {
          // Send message to room
          const userInfo = userConnections.get(ws);
          if (!userInfo) return;
          
          const messageData = {
            ...data,
            id: `msg-${Date.now()}-${Math.random()}`,
            timestamp: new Date()
          };
          
          // Send to all clients in room including sender
          const room = chatRooms.get(userInfo.roomId);
          if (room) {
            room.forEach(client => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(messageData));
              }
            });
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      // Remove from room and cleanup
      const userInfo = userConnections.get(ws);
      if (userInfo) {
        const room = chatRooms.get(userInfo.roomId);
        if (room) {
          room.delete(ws);
          if (room.size === 0) {
            chatRooms.delete(userInfo.roomId);
          }
        }
        userConnections.delete(ws);
        console.log(`User ${userInfo.username} left room ${userInfo.roomId}`);
      }
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });
  
  return httpServer;
}
