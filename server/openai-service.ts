import OpenAI from "openai";
import { type User, type EmotionBubble } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface CoupleAnalysis {
  summary: string;
  person1Analysis: {
    emotionalState: string;
    coreNeedImpact: string;
    recommendations: string[];
  };
  person2Analysis: {
    emotionalState: string;
    coreNeedImpact: string;
    recommendations: string[];
  };
  relationshipInsights: {
    discrepancies: string[];
    strengths: string[];
    areasForGrowth: string[];
  };
  therapistRecommendations: string[];
}

export async function analyzeCouplesDynamics(
  user1: User,
  user2: User,
  bubble: EmotionBubble,
  recentMessages?: string[]
): Promise<CoupleAnalysis> {
  const systemPrompt = `You are a compassionate couples therapist specializing in Tony Robbins' Six Human Needs framework. 
You analyze relationship dynamics based on each partner's core needs:
- Certainty: Need for safety, stability, and predictability
- Variety: Need for change, stimulation, and new experiences  
- Significance: Need to feel unique, important, and worthy
- Love/Connection: Need for love, closeness, and union
- Growth: Need to expand, develop, and evolve
- Contribution: Need to serve and give beyond oneself

Provide empathetic, practical guidance that honors both partners' perspectives.`;

  const userPrompt = `Analyze this couple's current situation:

Partner 1 (${user1.username}):
- Primary Need: ${user1.primaryNeed}
- Secondary Need: ${user1.secondaryNeed}
- Current Emotion: ${bubble.emotion}
- Emotion Intensity: ${bubble.emotionIntensity}/10
- Started: ${bubble.emotionTiming}
- Event: ${bubble.eventDescription}
- Trigger: ${bubble.emotionTrigger}
- Personal Story: ${bubble.personalStory}
- How they want to express: ${bubble.constructiveExpression}
- Partner's contribution to emotion: ${bubble.partnerContribution}

Partner 2 (${user2.username}):
- Primary Need: ${user2.primaryNeed}
- Secondary Need: ${user2.secondaryNeed}
${bubble.partnerEmotionCheck ? `
- Current Emotion: ${(bubble.partnerEmotionCheck as any).emotion}
- Emotion Intensity: ${(bubble.partnerEmotionCheck as any).emotionIntensity}/10
- Started: ${(bubble.partnerEmotionCheck as any).emotionTiming}
- Daily Effects: ${(bubble.partnerEmotionCheck as any).dailyEffects?.join(', ') || 'Not specified'}
- Event: ${(bubble.partnerEmotionCheck as any).eventDescription}
- Trigger: ${(bubble.partnerEmotionCheck as any).emotionTrigger}
- Personal Story: ${(bubble.partnerEmotionCheck as any).personalStory}
- How they want to express: ${(bubble.partnerEmotionCheck as any).constructiveExpression}
- Partner's contribution to emotion: ${(bubble.partnerEmotionCheck as any).partnerContribution}
` : '- Has not yet shared their emotional state'}

${recentMessages ? `Recent conversation:
${recentMessages.join('\n')}` : ''}

Provide a comprehensive JSON response with:
1. "summary": Overall assessment of the relationship dynamic (2-3 sentences)
2. "person1Analysis": {
   "emotionalState": Describe their current emotional experience and how it relates to their core needs
   "coreNeedImpact": How their primary/secondary needs are being challenged or fulfilled
   "recommendations": Array of 2-3 specific, actionable recommendations
}
3. "person2Analysis": Same structure as person1Analysis
4. "relationshipInsights": {
   "discrepancies": Array of 2-3 specific differences creating tension
   "strengths": Array of 2-3 relationship strengths to build upon
   "areasForGrowth": Array of 2-3 specific areas needing attention
}
5. "therapistRecommendations": Array of 3-4 specific exercises or strategies for the couple

Base your analysis on the comprehensive emotional data provided, including triggers, daily effects, personal stories, and constructive needs. Focus on how their different human needs create both challenges and opportunities for growth.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 1500
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      summary: result.summary || "Analysis in progress...",
      person1Analysis: {
        emotionalState: result.person1Analysis?.emotionalState || "",
        coreNeedImpact: result.person1Analysis?.coreNeedImpact || "",
        recommendations: result.person1Analysis?.recommendations || []
      },
      person2Analysis: {
        emotionalState: result.person2Analysis?.emotionalState || "",
        coreNeedImpact: result.person2Analysis?.coreNeedImpact || "",
        recommendations: result.person2Analysis?.recommendations || []
      },
      relationshipInsights: {
        discrepancies: result.relationshipInsights?.discrepancies || [],
        strengths: result.relationshipInsights?.strengths || [],
        areasForGrowth: result.relationshipInsights?.areasForGrowth || []
      },
      therapistRecommendations: result.therapistRecommendations || []
    };
  } catch (error) {
    console.error("Error analyzing couple dynamics:", error);
    throw new Error("Failed to analyze relationship dynamics");
  }
}

export async function generateTherapistMessage(
  context: string,
  recentMessages: string[]
): Promise<string> {
  const systemPrompt = `You are a warm, empathetic couples therapist. 
Join the conversation naturally, offering brief, supportive insights.
Keep responses under 3 sentences unless more detail is specifically needed.
Focus on validation, gentle observations, and constructive suggestions.`;

  const userPrompt = `Context: ${context}

Recent conversation:
${recentMessages.join('\n')}

Provide a brief, natural therapist response that joins this conversation supportively.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 200
    });

    return response.choices[0].message.content || "I'm here to support you both.";
  } catch (error) {
    console.error("Error generating therapist message:", error);
    return "I'm here to support you both through this.";
  }
}

export async function handleTherapistQuestion(
  question: string,
  askerName: string,
  partnerName: string,
  context: {
    // Asker's emotional state
    askerEmotion: string;
    askerIntensity: number;
    askerStory: string;
    askerTrigger: string;
    askerEvent: string;
    askerNeeds: string;
    askerDailyEffects: string[];
    askerConstructiveNeed: string;
    // Partner's emotional state
    partnerEmotion: string;
    partnerIntensity: number;
    partnerStory: string;
    partnerTrigger: string;
    partnerEvent: string;
    partnerNeeds: string;
    partnerDailyEffects: string[];
    partnerConstructiveNeed: string;
    // Recent messages
    recentMessages?: string[];
  }
): Promise<{ response: string; followUpQuestion: string }> {
  // Using gpt-4o-mini for cost-effectiveness
  const systemPrompt = `You are a compassionate couples therapist with deep understanding of both partners' emotional states.
You have access to detailed information about what each partner is experiencing, their triggers, and their needs.
Respond with empathy and professional insight that acknowledges the full context of their situation.
Always end with a thought-provoking question for both partners to consider together.`;

  const userPrompt = `${askerName} asks: "${question}"

COMPREHENSIVE EMOTIONAL CONTEXT:

${askerName}'s Emotional State:
- Feeling: ${context.askerEmotion} (intensity: ${context.askerIntensity}/10)
- Core needs: ${context.askerNeeds}
- What happened: ${context.askerEvent}
- Trigger: ${context.askerTrigger}
- Internal story: "${context.askerStory}"
- Daily impact: ${context.askerDailyEffects.join(', ') || 'none specified'}
- What they need: "${context.askerConstructiveNeed}"

${partnerName}'s Emotional State:
- Feeling: ${context.partnerEmotion} (intensity: ${context.partnerIntensity}/10)
- Core needs: ${context.partnerNeeds}
- What happened: ${context.partnerEvent}
- Trigger: ${context.partnerTrigger}
- Internal story: "${context.partnerStory}"
- Daily impact: ${context.partnerDailyEffects.join(', ') || 'none specified'}
- What they need: "${context.partnerConstructiveNeed}"

Recent conversation:
${context.recentMessages?.slice(-3).join('\n') || 'No recent messages'}

Based on this detailed understanding of both partners' experiences, provide a JSON response with:
1. "response": A compassionate message that acknowledges their specific situation and emotions (2-3 sentences)
2. "followUpQuestion": A question that helps them explore their triggers and needs together`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 300
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      response: result.response || `Thank you for asking, ${askerName}. Let me help you both explore this together.`,
      followUpQuestion: result.followUpQuestion || "What would help both of you feel more understood in this moment?"
    };
  } catch (error) {
    console.error("Error handling therapist question:", error);
    return {
      response: `Thank you for your question, ${askerName}. This is an important topic to explore together.`,
      followUpQuestion: "How can you both work together to better understand each other's perspective?"
    };
  }
}

export async function compileCouplesFeedback(
  user1Feedback: string,
  user2Feedback: string,
  user1: User,
  user2: User,
  emotionContext: any
): Promise<{ insight: string; sharedQuestion: string; individualGuidance: { user1: string; user2: string } }> {
  const systemPrompt = `You are an experienced couples therapist analyzing feedback from both partners.
Provide balanced insights that acknowledge both perspectives.
Create questions that encourage mutual understanding and connection.`;

  const userPrompt = `Both partners have shared their thoughts:

Partner 1 (${user1.primaryNeed}/${user1.secondaryNeed}): "${user1Feedback}"
Partner 2 (${user2.primaryNeed}/${user2.secondaryNeed}): "${user2Feedback}"

Emotional context:
- Partner 1 feels: ${emotionContext.emotion1}
- Partner 2 feels: ${emotionContext.emotion2}

Create a JSON response with:
1. "insight": A brief insight about their combined feedback (2-3 sentences)
2. "sharedQuestion": A question for them to explore together
3. "individualGuidance": { "user1": "Brief guidance for partner 1", "user2": "Brief guidance for partner 2" }`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 400
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      insight: result.insight || "Both of you are working to understand each other better.",
      sharedQuestion: result.sharedQuestion || "What small step could you take together today?",
      individualGuidance: {
        user1: result.individualGuidance?.user1 || "Focus on expressing your needs clearly.",
        user2: result.individualGuidance?.user2 || "Listen with an open heart."
      }
    };
  } catch (error) {
    console.error("Error compiling feedback:", error);
    return {
      insight: "Both of your perspectives are valid and important.",
      sharedQuestion: "How can you support each other through this?",
      individualGuidance: {
        user1: "Your feelings matter.",
        user2: "Your feelings matter."
      }
    };
  }
}

export async function generatePartnerSummary(
  user: User,
  bubble: EmotionBubble,
  isInitiator: boolean
): Promise<string> {
  const emotionData = isInitiator ? bubble : (bubble.partnerEmotionCheck as any);
  if (!emotionData) return "";
  
  const systemPrompt = `You are helping someone understand their partner's emotional state.
Create a brief, compassionate summary that helps them understand what their partner is experiencing.
Focus on empathy and understanding. Keep it to 2-3 sentences.`;

  const userPrompt = `Summarize this emotional state for their partner to understand:
- Feeling: ${emotionData.emotion} (intensity ${emotionData.emotionIntensity}/10)
- Trigger: ${emotionData.emotionTrigger}
- Their story: ${emotionData.personalStory}
- What they need: ${emotionData.constructiveExpression}
- Human needs: ${user.primaryNeed} and ${user.secondaryNeed}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 150
    });

    return response.choices[0].message.content || "";
  } catch (error) {
    console.error("Error generating partner summary:", error);
    return `Your partner is feeling ${emotionData.emotion} and would like to talk about what happened.`;
  }
}

export async function generatePrivateTherapyResponse(
  message: string,
  emotion: string,
  userNeeds: string,
  emotionContext: any,
  previousMessages: any[]
): Promise<{ response: string; suggestSendingBubble?: boolean }> {
  // Using gpt-4o-mini for cost-effectiveness, or gpt-4o for better quality
  const modelToUse = "gpt-4o-mini"; // Change to "gpt-4o" for higher quality responses
  
  const systemPrompt = `You are a compassionate therapist providing private, confidential support to someone processing their emotions.
This is a safe space where they can explore their feelings before deciding whether to share them with their partner.
Consider their human needs (${userNeeds}) and current emotion (${emotion}) in your responses.
Be supportive, ask clarifying questions, and help them understand their feelings better.
When they seem ready or express readiness to share with their partner, acknowledge this positively.`;

  const conversationContext = previousMessages.map(m => `${m.sender}: ${m.text}`).join('\n');
  
  const userPrompt = `Current emotion: ${emotion}
Human needs: ${userNeeds}
Context: ${emotionContext?.message || 'Processing emotions'}

Recent conversation:
${conversationContext}

User says: "${message}"

Provide a compassionate, therapeutic response that:
1. Validates their feelings
2. Helps them explore and understand their emotions
3. Asks a helpful question or provides insight
4. If they express readiness to share with their partner, acknowledge and support this

Respond in JSON format with:
- "response": Your therapeutic response (2-3 sentences)
- "suggestSendingBubble": true/false (true if they seem ready to share with partner)`;

  try {
    console.log("Generating private therapy response with context:", {
      emotion,
      userNeeds,
      messageCount: previousMessages.length,
      currentMessage: message
    });
    
    const response = await openai.chat.completions.create({
      model: modelToUse,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 200
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    console.log("Therapy response received:", result);
    
    return {
      response: result.response || "Thank you for sharing that. How does it feel to express this?",
      suggestSendingBubble: result.suggestSendingBubble || false
    };
  } catch (error) {
    console.error("Error generating private therapy response:", error);
    return {
      response: "I hear you. What you're feeling is valid. Can you tell me more about what's behind these emotions?",
      suggestSendingBubble: false
    };
  }
}

export async function generateConversationStarter(
  sender: User,
  receiver: User,
  bubble: EmotionBubble
): Promise<{ senderIntro: string; receiverIntro: string; starterPrompts: string[] }> {
  // Using gpt-4o-mini for cost-effectiveness
  const senderEmotion = bubble;
  const receiverEmotion = bubble.partnerEmotionCheck as any;
  
  if (!senderEmotion || !receiverEmotion) {
    return {
      senderIntro: "Let's talk about how you're feeling.",
      receiverIntro: "Your partner wants to share their feelings with you.",
      starterPrompts: ["How are you feeling right now?", "What's on your mind?"]
    };
  }

  const systemPrompt = `You are a compassionate couples therapist helping two partners start a difficult conversation.
Both partners have shared their emotional states and need help bridging understanding.
Create personalized introductions and conversation starters that acknowledge both perspectives.
Be warm, validating, and focus on fostering connection.`;

  const userPrompt = `Help these partners start their conversation:

Partner 1 (${sender.primaryNeed}/${sender.secondaryNeed} personality):
- Feeling: ${senderEmotion.emotion} (${senderEmotion.emotionIntensity}/10 intensity)
- Situation: ${senderEmotion.eventDescription}
- Trigger: ${senderEmotion.emotionTrigger}
- Their need: ${senderEmotion.constructiveExpression}
- Internal experience: ${senderEmotion.personalStory}

Partner 2 (${receiver.primaryNeed}/${receiver.secondaryNeed} personality):
- Feeling: ${receiverEmotion.emotion} (${receiverEmotion.emotionIntensity}/10 intensity)
- Situation: ${receiverEmotion.eventDescription}
- Trigger: ${receiverEmotion.emotionTrigger}
- Their need: ${receiverEmotion.constructiveExpression}
- Internal experience: ${receiverEmotion.personalStory}

Create a JSON response with:
1. "senderIntro": A 2-3 sentence message for Partner 1 that validates their feelings and helps them understand Partner 2's perspective
2. "receiverIntro": A 2-3 sentence message for Partner 2 that validates their feelings and helps them understand Partner 1's perspective
3. "starterPrompts": An array of 3 gentle conversation starters that could help them connect`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 400
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      senderIntro: result.senderIntro || "Your feelings are valid. Let's explore this together.",
      receiverIntro: result.receiverIntro || "Your partner is reaching out. Let's listen with an open heart.",
      starterPrompts: result.starterPrompts || [
        "Can you help me understand what you're experiencing?",
        "What do you need from me right now?",
        "How can we work through this together?"
      ]
    };
  } catch (error) {
    console.error("Error generating conversation starter:", error);
    return {
      senderIntro: `You're feeling ${senderEmotion.emotion} and your partner is feeling ${receiverEmotion.emotion}. Both of your feelings are valid.`,
      receiverIntro: `Your partner is feeling ${senderEmotion.emotion} while you're feeling ${receiverEmotion.emotion}. Let's explore this together.`,
      starterPrompts: [
        "How are you feeling about what happened?",
        "What would help you feel heard right now?",
        "Can we take turns sharing our perspectives?"
      ]
    };
  }
}