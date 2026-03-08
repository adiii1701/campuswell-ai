import { ConversationTurn, AssessmentData, UserProfile } from '../types';
import { getAcademicStatusDescription, calculateRiskScore, calculateGad7Score, calculatePhq9Score } from '../utils/assessment';
import { detectCrisis } from '../utils/crisisDetection';
import { analyzeSentiment } from '../utils/sentimentAnalysis';
import { cleanAIResponse } from '../utils/responseCleanup';
import { logger } from '../utils/logger';
import { ollamaRateLimiter } from '../utils/rateLimiter';

interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
  digest: string;
}

/**
 * Analyze user input using Ollama's Empathetic-AI model
 * Enhanced with full context: crisis detection, sentiment, assessment metrics
 */
export const analyzeWithOllama = async (
  userInput: string,
  conversationHistory: ConversationTurn[],
  assessmentData: AssessmentData,
  userProfile?: UserProfile,
  emotionContext?: string
): Promise<string> => {
  // Check rate limit
  if (!ollamaRateLimiter.tryCall()) {
    logger.warn('Ollama rate limit exceeded', {
      remaining: ollamaRateLimiter.getRemainingCalls(),
      timeUntilNext: ollamaRateLimiter.getTimeUntilNextCall(),
    });
    return '';
  }

  const ollamaUrl = process.env.REACT_APP_OLLAMA_URL || 'http://localhost:11434';
  
  try {
    // Analyze current message for crisis and sentiment
    const hasCrisisKeywords = detectCrisis(userInput);
    const currentSentiment = analyzeSentiment(userInput);
    
    // Build conversation context (last 8 messages)
    const recentHistory = conversationHistory.slice(-8).map(msg => 
      `${msg.role === 'user' ? 'Student' : 'Counselor'}: ${msg.content}`
    ).join('\n');

    // Build comprehensive assessment context if available
    let assessmentContext = '';
    if (assessmentData.academicYear) {
      const riskScore = calculateRiskScore(assessmentData);
      const gad7 = calculateGad7Score(assessmentData);
      const phq9 = calculatePhq9Score(assessmentData);
      
      assessmentContext = `
Student Profile:
- Academic Stage: ${getAcademicStatusDescription(assessmentData.academicYear)}
- Age: ${assessmentData.age || 'Not specified'}

Current Wellbeing Metrics:
- Overall Risk Score: ${riskScore}/10 ${riskScore >= 7 ? '(HIGH - needs support)' : riskScore >= 4 ? '(MODERATE)' : '(LOW)'}
- Stress Level: ${assessmentData.stressLevel || 'Not assessed'}/5
- Anxiety Frequency: ${assessmentData.anxietyLevel || 'Not assessed'}/5
- Sleep Quality: ${assessmentData.sleepQuality || 'Not assessed'}/5
- Academic Pressure: ${assessmentData.academicPressure || 'Not assessed'}/5
- Social Support Satisfaction: ${assessmentData.socialSupport || 'Not assessed'}/5

Mental Health Screening Results:
- GAD-7 (Anxiety): ${gad7.category !== 'not_assessed' ? `${gad7.category} (score: ${gad7.score}/21)` : 'Not assessed'}
- PHQ-9 (Depression): ${phq9.category !== 'not_assessed' ? `${phq9.category} (score: ${phq9.score}/27)` : 'Not assessed'}
`;
    }

    // Build sentiment and crisis context
    const sentimentContext = `
Current Message Analysis:
- Sentiment: ${currentSentiment.sentiment} (intensity: ${(currentSentiment.intensity * 100).toFixed(0)}%)
- Detected Emotions: ${currentSentiment.emotions.length > 0 ? currentSentiment.emotions.join(', ') : 'neutral'}
- Crisis Keywords Detected: ${hasCrisisKeywords ? 'YES - HIGH ALERT' : 'No'}
${emotionContext ? `- Emotion Trend: ${emotionContext}` : ''}
`;

    // Build special instructions based on context
    let specialInstructions = '';
    if (hasCrisisKeywords) {
      specialInstructions = `
⚠️ CRITICAL: Crisis keywords detected. While crisis resources have been shown, provide immediate emotional validation and support. Be extra gentle and supportive.`;
    } else if (currentSentiment.sentiment === 'very_negative' || currentSentiment.intensity > 0.8) {
      specialInstructions = `
⚠️ ALERT: Student is in high distress. Prioritize emotional validation and grounding before problem-solving.`;
    } else if (assessmentData.academicYear && calculateRiskScore(assessmentData) >= 7) {
      specialInstructions = `
⚠️ NOTE: High overall risk score. Student needs comprehensive support and may benefit from professional resources.`;
    }

    const prompt = `You are CampusWell AI, an empathetic mental health counselor for college students. You provide warm, intelligent, evidence-based support.
${assessmentContext}
${sentimentContext}
${specialInstructions}

Recent Conversation:
${recentHistory || '(First message)'}

Student says: "${userInput}"

INSTRUCTIONS:
1. **Match their energy**: If they give a short response, keep yours short too (2-3 sentences max)
2. **Gratitude = move on**: If they say "thanks" or "that helps", acknowledge briefly and ask what's next
3. Validate emotion FIRST before giving advice (especially if distress is high)
4. Be conversational - like a caring friend who's also a trained counselor
5. If they shared a problem, provide 2-3 concrete, actionable strategies
6. Ask ONE follow-up question (not multiple)
7. Keep responses SHORT: 2-3 sentences for simple queries, 4-5 for complex issues
8. Be specific: "Try 4-7-8 breathing" not "manage your stress"
9. Don't repeat yourself - if you already discussed something, don't bring it up again
10. If crisis/high distress: focus on immediate coping, don't overwhelm

CRITICAL - DO NOT INCLUDE:
❌ NO meta-commentary like "(This validates their emotion...)"
❌ NO explanations of what you're doing like "(Note: ...)"
❌ NO parenthetical notes about your approach
❌ NO clinical annotations or explanations
❌ NO repeating their assessment data back (they know they're stressed/anxious)
❌ NO long paragraphs - keep it brief and natural
❌ ONLY the actual conversational response the student will read

Respond now as the counselor (no meta-commentary):`;

    const response = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'seabass118/empathetic-ai',
        prompt: prompt.trim(),
        stream: false,
        options: {
          temperature: 0.8,
          top_p: 0.9,
          num_predict: 250, // Limit response length for conversational feel
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    const rawResponse = data.response || '';
    
    // Clean up any meta-commentary before returning
    return cleanAIResponse(rawResponse);
  } catch (error) {
    logger.error('Ollama API request failed', error);
    return '';
  }
};

/**
 * Check if Ollama is available and has the empathetic-ai model
 */
export const checkOllamaAvailability = async (): Promise<boolean> => {
  const ollamaUrl = process.env.REACT_APP_OLLAMA_URL || 'http://localhost:11434';
  
  try {
    const response = await fetch(`${ollamaUrl}/api/tags`, {
      method: 'GET',
    });
    
    if (!response.ok) return false;
    
    const data = await response.json();
    const models: OllamaModel[] = data.models || [];
    return models.some((m: OllamaModel) => m.name.includes('empathetic-ai'));
  } catch (error) {
    return false;
  }
};
