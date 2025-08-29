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

Provide empathetic, practical guidance that honors both partners' perspectives.
IMPORTANT: Compile and analyze BOTH partners' complete emotional data to provide comprehensive insights.`;

  const partnerCheck = bubble.partnerEmotionCheck as any;
  
  const userPrompt = `Analyze this couple's current situation by compiling BOTH partners' emotional experiences:

Partner 1 (${user1.username}):
- Primary Need: ${user1.primaryNeed}
- Secondary Need: ${user1.secondaryNeed}
- Current Emotion: ${bubble.emotion}
- Emotion Intensity: ${bubble.emotionIntensity}/10
- Started: ${bubble.emotionTiming}
- Daily Effects: ${bubble.dailyEffects?.join(', ') || 'Not specified'}
- Event Description: ${bubble.eventDescription}
- Emotional Trigger: ${bubble.emotionTrigger}
- Personal Story: ${bubble.personalStory}
- How they want to express: ${bubble.constructiveExpression}
- Partner's contribution to emotion: ${bubble.partnerContribution}
- Informed Message: ${bubble.informedMessage || 'Not provided'}

Partner 2 (${user2.username}):
- Primary Need: ${user2.primaryNeed}
- Secondary Need: ${user2.secondaryNeed}
${partnerCheck ? `
- Current Emotion: ${partnerCheck.emotion}
- Emotion Intensity: ${partnerCheck.emotionIntensity}/10
- Started: ${partnerCheck.emotionTiming}
- Daily Effects: ${partnerCheck.dailyEffects?.join(', ') || 'Not specified'}
- Event Description: ${partnerCheck.eventDescription}
- Emotional Trigger: ${partnerCheck.emotionTrigger}
- Personal Story: ${partnerCheck.personalStory}
- How they want to express: ${partnerCheck.constructiveExpression}
- Partner's contribution: ${partnerCheck.partnerContribution}
- Informed Message: ${partnerCheck.informedMessage || 'Not provided'}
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
  user1: User,
  user2: User,
  bubble: EmotionBubble
): Promise<string> {
  const partnerCheck = bubble.partnerEmotionCheck as any;
  
  if (!bubble || !partnerCheck) {
    return "Waiting for both partners to share their emotional states.";
  }
  
  const systemPrompt = `You are a warm, empathetic couples therapist.
Create a personalized opening message that acknowledges BOTH partners' emotional states.
Synthesize their experiences into a compassionate, unified summary that helps them understand each other.
Keep it to 3-4 sentences that validate both perspectives and encourage healthy dialogue.`;

  const userPrompt = `Create a personalized summary that acknowledges BOTH partners' emotional experiences:

${user1.username} (${user1.primaryNeed}/${user1.secondaryNeed}):
- Feeling: ${bubble.emotion} (intensity ${bubble.emotionIntensity}/10)
- Trigger: ${bubble.emotionTrigger}
- Story: ${bubble.personalStory}
- Needs: ${bubble.constructiveExpression}
- Daily effects: ${bubble.dailyEffects?.join(', ')}

${user2.username} (${user2.primaryNeed}/${user2.secondaryNeed}):
- Feeling: ${partnerCheck.emotion} (intensity ${partnerCheck.emotionIntensity}/10)
- Trigger: ${partnerCheck.emotionTrigger}
- Story: ${partnerCheck.personalStory}
- Needs: ${partnerCheck.constructiveExpression}
- Daily effects: ${partnerCheck.dailyEffects?.join(', ')}

Create a unified, personalized message that helps both partners understand each other's experiences.`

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
    return `Both partners have shared their emotional experiences and are ready to connect.`;
  }
}