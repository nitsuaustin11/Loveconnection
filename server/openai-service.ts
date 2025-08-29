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
- Event: ${(bubble.partnerEmotionCheck as any).eventDescription}
- Personal Story: ${(bubble.partnerEmotionCheck as any).personalStory}
` : '- Has not yet shared their emotional state'}

${recentMessages ? `Recent conversation:
${recentMessages.join('\n')}` : ''}

Provide a JSON response analyzing their dynamics, identifying discrepancies, and offering therapeutic guidance.
Focus on how their different human needs create both challenges and opportunities for growth.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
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
      model: "gpt-5",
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
      model: "gpt-5",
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