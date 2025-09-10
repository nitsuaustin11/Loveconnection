import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertTestSessionSchema, updateTestSessionSchema, insertUserSchema, insertEmotionBubbleSchema, type Question, type TestResult, type User } from "@shared/schema";
import questionsData from "../attached_assets/human_needs_personality_test_unique_weights_1756051020264.json";
import emotionalResponseData from "../attached_assets/240 emotional responses_1756058133631.json";
import { analyzeCouplesDynamics, generateTherapistMessage, generatePartnerSummary, generateConversationStarter, handleTherapistQuestion, compileCouplesFeedback } from "./openai-service";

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

  // Get user by ID
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Get current user (me) - using userId from body for simplicity
  app.get("/api/users/me", async (req, res) => {
    try {
      // In a real app, you'd get this from session/JWT
      // For now, we'll accept it as a query parameter
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(401).json({ message: "User ID required" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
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

  // Accept Terms and Conditions
  app.post("/api/auth/accept-terms", async (req, res) => {
    try {
      const { userId, termsVersion } = req.body;
      
      console.log('Accept terms request:', { userId, termsVersion });
      
      if (!userId || !termsVersion) {
        return res.status(400).json({ message: "User ID and terms version are required" });
      }
      
      // Check if user exists first
      const existingUser = await storage.getUser(userId);
      console.log('Existing user found:', existingUser ? 'YES' : 'NO');
      
      const user = await storage.updateUser(userId, {
        termsAccepted: 1,
        termsAcceptedAt: new Date(),
        termsVersion
      });
      
      console.log('Updated user:', user ? 'SUCCESS' : 'FAILED');
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error('Accept terms error:', error);
      res.status(500).json({ message: "Failed to accept terms" });
    }
  });

  // Hide introduction screen
  app.post("/api/auth/hide-intro", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const user = await storage.updateUser(userId, {
        introHidden: 1
      });
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: "Failed to hide intro" });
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

  // Get chat messages for a room
  app.get("/api/chat-messages/:roomId", async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.roomId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  // Generate partner summary
  app.post("/api/partner-summary", async (req, res) => {
    try {
      const { userId, bubbleId, isInitiator } = req.body;
      
      const user = await storage.getUser(userId);
      const bubbles = await storage.getEmotionBubbles(userId);
      const bubble = bubbles.find(b => b.id === bubbleId);
      
      if (!user || !bubble) {
        return res.status(404).json({ message: "Data not found" });
      }
      
      const summary = await generatePartnerSummary(user, bubble, isInitiator);
      res.json({ summary });
    } catch (error) {
      console.error("Partner summary error:", error);
      res.status(500).json({ message: "Failed to generate partner summary" });
    }
  });

  // Generate conversation starters
  app.post("/api/conversation-starter", async (req, res) => {
    try {
      const { senderId, receiverId, bubbleId } = req.body;
      
      const sender = await storage.getUser(senderId);
      const receiver = await storage.getUser(receiverId);
      const bubbles = await storage.getEmotionBubbles(senderId);
      const bubble = bubbles.find(b => b.id === bubbleId);
      
      if (!sender || !receiver || !bubble) {
        return res.status(404).json({ message: "Data not found" });
      }
      
      const starters = await generateConversationStarter(sender, receiver, bubble);
      res.json(starters);
    } catch (error) {
      console.error("Conversation starter error:", error);
      res.status(500).json({ message: "Failed to generate conversation starters" });
    }
  });

  // Get AI analysis for a couple
  app.post("/api/ai-analysis", async (req, res) => {
    try {
      const { userId1, userId2, bubbleId } = req.body;
      
      const user1 = await storage.getUser(userId1);
      const user2 = await storage.getUser(userId2);
      const bubbles = await storage.getEmotionBubbles(userId1);
      const bubble = bubbles.find(b => b.id === bubbleId);
      
      if (!user1 || !user2 || !bubble) {
        return res.status(404).json({ message: "Data not found" });
      }
      
      // Get recent chat messages if available
      let recentMessages: string[] = [];
      if (bubble.chatRoomId) {
        const messages = await storage.getChatMessages(bubble.chatRoomId);
        recentMessages = messages.slice(-10).map(m => `${m.senderName}: ${m.text}`);
      }
      
      const analysis = await analyzeCouplesDynamics(user1, user2, bubble, recentMessages);
      res.json(analysis);
    } catch (error) {
      console.error("AI analysis error:", error);
      res.status(500).json({ message: "Failed to generate AI analysis" });
    }
  });

  // Emotion Bubble Routes
  app.post("/api/emotion-bubbles", async (req, res) => {
    try {
      console.log("=== EMOTION BUBBLE CREATE REQUEST ===");
      console.log("Request body:", req.body);
      
      // Parse and validate the bubble data
      const bubbleData = insertEmotionBubbleSchema.parse(req.body);
      console.log("Validated bubble data:", bubbleData);
      
      // Generate a chat room ID for this bubble
      const chatRoomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const bubbleWithRoom = {
        ...bubbleData,
        chatRoomId,
        status: 'pending'
      };
      
      console.log("Creating bubble with room:", bubbleWithRoom);
      const bubble = await storage.createEmotionBubble(bubbleWithRoom);
      console.log("Bubble created successfully:", bubble);
      console.log("=====================================");
      
      res.json(bubble);
    } catch (error) {
      console.error("=== ERROR CREATING EMOTION BUBBLE ===");
      console.error("Error details:", error);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }
      console.error("Request body was:", req.body);
      console.error("=====================================");
      
      const errorMessage = error instanceof Error ? error.message : "Failed to create emotion bubble";
      res.status(400).json({ message: errorMessage });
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

  // Partner Request Routes
  app.post("/api/partner-requests", async (req, res) => {
    try {
      const { fromUserId, toUsername } = req.body;
      
      // Find the target user by username
      const toUser = await storage.getUserByUsername(toUsername);
      if (!toUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check if request already exists
      const existingRequest = await storage.getPartnerRequestByUsers(fromUserId, toUser.id);
      if (existingRequest) {
        return res.status(400).json({ message: "Partner request already sent" });
      }
      
      // Check if users are already partners
      const fromUser = await storage.getUser(fromUserId);
      if (fromUser?.partnerId === toUser.id) {
        return res.status(400).json({ message: "Already partners" });
      }
      
      // Create the partner request
      const request = await storage.createPartnerRequest({
        fromUserId,
        toUserId: toUser.id,
        status: "pending"
      });
      
      res.json(request);
    } catch (error) {
      console.error("Error creating partner request:", error);
      res.status(500).json({ message: "Failed to send partner request" });
    }
  });

  app.get("/api/partner-requests/:userId", async (req, res) => {
    try {
      const requests = await storage.getPartnerRequests(req.params.userId);
      
      // Enrich with usernames
      const enrichedRequests = await Promise.all(requests.map(async request => {
        const fromUser = await storage.getUser(request.fromUserId);
        const toUser = await storage.getUser(request.toUserId);
        return {
          ...request,
          fromUsername: fromUser?.username,
          toUsername: toUser?.username
        };
      }));
      
      res.json(enrichedRequests);
    } catch (error) {
      res.status(500).json({ message: "Failed to get partner requests" });
    }
  });

  app.patch("/api/partner-requests/:id/respond", async (req, res) => {
    try {
      const { status, userId } = req.body; // status should be "accepted" or "rejected"
      
      if (status !== "accepted" && status !== "rejected") {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      // Update the request
      const updatedRequest = await storage.updatePartnerRequest(req.params.id, {
        status,
        respondedAt: new Date()
      });
      
      if (!updatedRequest) {
        return res.status(404).json({ message: "Partner request not found" });
      }
      
      // If accepted, update both users to be partners
      if (status === "accepted") {
        await storage.updateUser(updatedRequest.fromUserId, { partnerId: updatedRequest.toUserId });
        await storage.updateUser(updatedRequest.toUserId, { partnerId: updatedRequest.fromUserId });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error responding to partner request:", error);
      res.status(500).json({ message: "Failed to respond to partner request" });
    }
  });

  app.delete("/api/partner-connections/:userId", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      if (user.partnerId) {
        // Disconnect both users
        await storage.updateUser(user.id, { partnerId: null });
        await storage.updateUser(user.partnerId, { partnerId: null });
      }
      
      res.json({ message: "Partner disconnected successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to disconnect partner" });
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

  // Private Therapy Sessions
  
  // Initialize a private therapy session
  app.post("/api/therapy-sessions", async (req, res) => {
    try {
      const { emotion, userId, userNeeds, emotionContext } = req.body;
      const sessionId = `therapy-${userId}-${Date.now()}`;
      
      // Store session data in database
      const therapySession = await storage.createTherapySession({
        sessionId,
        userId,
        emotion,
        userNeeds,
        emotionContext,
        messages: [],
        isPrivate: 1,
        status: "active",
        bubbleId: null
      });
      
      // Generate contextual initial message
      const initialMessage = `I see you're feeling ${emotion.toLowerCase()}. As someone with ${userNeeds} as your core needs, this emotion makes sense. This is a safe, private space - nothing we discuss here will be shared with your partner unless you choose to. What specific situation or thoughts are triggering these ${emotion.toLowerCase()} feelings right now?`;
      
      res.json({
        sessionId,
        initialMessage
      });
    } catch (error) {
      console.error('Failed to create therapy session:', error);
      res.status(500).json({ message: "Failed to create therapy session" });
    }
  });
  
  // Handle messages in private therapy session
  app.post("/api/therapy-sessions/message", async (req, res) => {
    try {
      const { sessionId, message, emotion, userNeeds, emotionContext } = req.body;
      
      // Get or create session from database
      let session = await storage.getTherapySession(sessionId);
      if (!session) {
        session = await storage.createTherapySession({
          sessionId,
          userId: sessionId.split('-')[1],
          emotion,
          userNeeds,
          emotionContext,
          messages: [],
          isPrivate: 1,
          status: "active",
          bubbleId: null
        });
      }
      
      // Add user message to session
      const updatedMessages = [...(session.messages || []), {
        sender: 'user',
        text: message,
        timestamp: new Date()
      }];
      
      // Log the context being sent
      console.log('Sending to therapist:', {
        message,
        emotion,
        userNeeds,
        emotionContext: emotionContext ? 'Has context' : 'No context',
        previousMessagesCount: updatedMessages.length
      });
      
      // Generate therapist response using OpenAI
      const { generatePrivateTherapyResponse } = await import('./openai-service.js');
      
      const therapistResponse = await generatePrivateTherapyResponse(
        message,
        emotion || session.emotion,
        userNeeds || session.userNeeds,
        emotionContext || session.emotionContext,
        updatedMessages.slice(-5) // Last 5 messages for context
      );
      
      console.log('Therapist response:', therapistResponse);
      
      // Add therapist response to messages
      updatedMessages.push({
        sender: 'therapist',
        text: therapistResponse.response,
        timestamp: new Date()
      });
      
      // Update session in database
      await storage.updateTherapySession(sessionId, {
        messages: updatedMessages
      });
      
      // Also save as chat messages for therapy room
      const therapyRoomId = `therapy-private-${sessionId}`;
      await storage.createChatMessage({
        roomId: therapyRoomId,
        senderId: session.userId,
        senderName: "You",
        text: message,
        type: "user",
        metadata: null
      });
      
      await storage.createChatMessage({
        roomId: therapyRoomId,
        senderId: "therapist",
        senderName: "Therapist",
        text: therapistResponse.response,
        type: "therapist",
        metadata: { suggestSendingBubble: therapistResponse.suggestSendingBubble }
      });
      
      // Check if user is ready to send bubble
      const readyPhrases = ['ready to send', 'send bubble', 'share with partner', 'ready to share'];
      const isReady = readyPhrases.some(phrase => 
        message.toLowerCase().includes(phrase)
      );
      
      res.json({
        response: therapistResponse.response,
        readyToSendBubble: isReady || therapistResponse.suggestSendingBubble
      });
    } catch (error) {
      console.error('Failed to handle therapy message:', error);
      // Fallback response if OpenAI fails
      const fallbackResponses = [
        "That's an important insight. How does recognizing this make you feel?",
        "I hear you. What would help you feel more understood in this situation?",
        "Your feelings are valid. What support do you need right now?",
        "Thank you for sharing that. What's the most challenging part for you?"
      ];
      const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      
      res.json({
        response: randomResponse,
        readyToSendBubble: false
      });
    }
  });

  // Get therapy sessions for a user
  app.get("/api/therapy-sessions/:userId", async (req, res) => {
    try {
      const userSessions = await storage.getTherapySessions(req.params.userId);
      
      const formattedSessions = userSessions.map(session => ({
        sessionId: session.sessionId,
        emotion: session.emotion,
        messages: session.messages,
        startTime: session.createdAt,
        status: session.status,
        bubbleId: session.bubbleId
      }));
      
      res.json(formattedSessions);
    } catch (error) {
      console.error('Failed to get therapy sessions:', error);
      res.status(500).json({ message: "Failed to get therapy sessions" });
    }
  });
  
  // Get specific therapy session messages (for revisiting)
  app.get("/api/therapy-sessions/messages/:sessionId", async (req, res) => {
    try {
      const therapyRoomId = `therapy-private-${req.params.sessionId}`;
      const messages = await storage.getChatMessages(therapyRoomId);
      res.json(messages);
    } catch (error) {
      console.error('Failed to get therapy messages:', error);
      res.status(500).json({ message: "Failed to get therapy messages" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for chat rooms
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Track chat rooms and connections
  const chatRooms = new Map<string, Set<WebSocket>>();
  const userConnections = new Map<WebSocket, { userId: string; username: string; roomId: string }>();
  
  // Heartbeat to keep connections alive
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    });
  }, 30000);
  
  // Cleanup on server shutdown
  process.on('SIGTERM', () => {
    clearInterval(heartbeatInterval);
    wss.clients.forEach((ws) => {
      ws.close();
    });
  });
  
  wss.on('connection', (ws) => {
    
    ws.on('message', async (message) => {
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
          
          // User joined room
          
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
          
          // Persist message to database
          await storage.createChatMessage({
            roomId: userInfo.roomId,
            senderId: data.senderId,
            senderName: data.senderName,
            text: data.text,
            type: "user",
            metadata: null
          });
          
          // Send to all clients in room including sender
          const room = chatRooms.get(userInfo.roomId);
          if (room) {
            room.forEach(client => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(messageData));
              }
            });
          }
        } else if (data.type === 'therapist-question') {
          // Handle direct question to therapist
          const userInfo = userConnections.get(ws);
          if (!userInfo) return;
          
          try {
            const { question } = data;
            const room = chatRooms.get(userInfo.roomId);
            if (!room) return;
            
            // Get partner info
            let partnerInfo: { userId: string; username: string; roomId: string } | null = null;
            room.forEach(client => {
              const info = userConnections.get(client);
              if (info && info.userId !== userInfo.userId) {
                partnerInfo = info;
              }
            });
            
            // Get users for context
            const asker = await storage.getUser(userInfo.userId);
            const partner = partnerInfo ? await storage.getUser(partnerInfo.userId) : null;
            
            if (!asker) return;
            
            // Get recent messages for context
            const chatMessages = await storage.getChatMessages(userInfo.roomId);
            const recentMessages = chatMessages.slice(-5).map(m => `${m.senderName}: ${m.text}`);
            
            // Get full emotion context from the bubble with all details
            const bubbles = await storage.getEmotionBubbles(asker.id);
            const activeBubble = bubbles.find(b => b.chatRoomId === userInfo.roomId);
            
            const partnerCheck = activeBubble?.partnerEmotionCheck as any;
            
            // Build comprehensive context with all emotion bubble data
            const context = {
              // Asker's full emotional state
              askerEmotion: activeBubble?.emotion || 'unknown',
              askerIntensity: activeBubble?.emotionIntensity || 0,
              askerStory: activeBubble?.personalStory || '',
              askerTrigger: activeBubble?.emotionTrigger || '',
              askerEvent: activeBubble?.eventDescription || '',
              askerNeeds: `${asker.primaryNeed}/${asker.secondaryNeed}`,
              askerDailyEffects: activeBubble?.dailyEffects || [],
              askerConstructiveNeed: activeBubble?.constructiveExpression || '',
              
              // Partner's full emotional state
              partnerEmotion: partnerCheck?.emotion || 'unknown',
              partnerIntensity: partnerCheck?.emotionIntensity || 0,
              partnerStory: partnerCheck?.personalStory || '',
              partnerTrigger: partnerCheck?.emotionTrigger || '',
              partnerEvent: partnerCheck?.eventDescription || '',
              partnerNeeds: partner ? `${partner.primaryNeed}/${partner.secondaryNeed}` : 'unknown',
              partnerDailyEffects: partnerCheck?.dailyEffects || [],
              partnerConstructiveNeed: partnerCheck?.constructiveExpression || '',
              
              // Recent conversation context
              recentMessages
            };
            
            // Generate AI response
            const aiResponse = await handleTherapistQuestion(
              question,
              userInfo.username,
              partnerInfo?.username || 'your partner',
              context
            );
            
            // Save and broadcast the question
            const questionMessage = await storage.createChatMessage({
              roomId: userInfo.roomId,
              senderId: userInfo.userId,
              senderName: userInfo.username,
              text: `Question for therapist: "${question}"`,
              type: 'user'
            });
            
            // Save and broadcast the AI response
            const aiMessage = await storage.createChatMessage({
              roomId: userInfo.roomId,
              senderId: 'ai-therapist',
              senderName: 'Therapist',
              text: `${aiResponse.response}\n\nFor both of you: ${aiResponse.followUpQuestion}`,
              type: 'ai'
            });
            
            // Broadcast messages to all in room
            const messages = [
              {
                type: 'message',
                id: questionMessage.id,
                text: questionMessage.text,
                senderId: questionMessage.senderId,
                senderName: questionMessage.senderName,
                timestamp: questionMessage.createdAt,
                isAI: false
              },
              {
                type: 'message',
                id: aiMessage.id,
                text: aiMessage.text,
                senderId: aiMessage.senderId,
                senderName: aiMessage.senderName,
                timestamp: aiMessage.createdAt,
                isAI: true
              }
            ];
            
            room.forEach(client => {
              if (client.readyState === WebSocket.OPEN) {
                messages.forEach(msg => client.send(JSON.stringify(msg)));
              }
            });
          } catch (error) {
            if (process.env.NODE_ENV === 'development') {
              console.error('Therapist question error:', error);
            }
          }
        } else if (data.type === 'ai-request') {
          // Generate AI therapist message
          const userInfo = userConnections.get(ws);
          if (!userInfo) return;
          
          try {
            // Get recent messages for context
            const messages = await storage.getChatMessages(userInfo.roomId);
            const recentMessages = messages.slice(-10).map(m => `${m.senderName}: ${m.text}`);
            
            const aiResponse = await generateTherapistMessage(data.context || "", recentMessages);
            
            // Save AI message
            const aiMessage = await storage.createChatMessage({
              roomId: userInfo.roomId,
              senderId: "ai-therapist",
              senderName: "Therapist",
              text: aiResponse,
              type: "ai",
              metadata: { context: data.context }
            });
            
            // Broadcast AI message to room
            const messageData = {
              type: 'message',
              id: aiMessage.id,
              text: aiMessage.text,
              senderId: aiMessage.senderId,
              senderName: aiMessage.senderName,
              timestamp: aiMessage.createdAt,
              isAI: true
            };
            
            const room = chatRooms.get(userInfo.roomId);
            if (room) {
              room.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                  client.send(JSON.stringify(messageData));
                }
              });
            }
          } catch (error) {
            if (process.env.NODE_ENV === 'development') {
              console.error('AI generation error:', error);
            }
          }
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('WebSocket message error:', error);
        }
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
        // User left room
      }
    });
    
    ws.on('error', (error) => {
      if (process.env.NODE_ENV === 'development') {
        console.error('WebSocket error:', error);
      }
    });
  });
  
  return httpServer;
}
