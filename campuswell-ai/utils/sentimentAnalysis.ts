/**
 * Sentiment analysis for user messages
 * Analyzes emotional tone and intensity
 */

export type Sentiment = 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative' | 'crisis';

export interface SentimentResult {
  sentiment: Sentiment;
  intensity: number; // 0-1 scale
  emotions: string[];
  confidence: number;
}

/**
 * Positive emotion indicators
 */
const POSITIVE_INDICATORS = [
  'good', 'great', 'excellent', 'amazing', 'wonderful', 'happy', 'excited',
  'relieved', 'better', 'improved', 'grateful', 'thankful', 'proud', 'confident',
  'hopeful', 'optimistic', 'calm', 'peaceful', 'content', 'satisfied'
];

/**
 * Negative emotion indicators
 */
const NEGATIVE_INDICATORS = [
  'bad', 'terrible', 'awful', 'horrible', 'sad', 'depressed', 'anxious', 'worried',
  'stressed', 'overwhelmed', 'frustrated', 'angry', 'mad', 'upset', 'disappointed',
  'hopeless', 'helpless', 'lonely', 'isolated', 'tired', 'exhausted', 'burned out',
  'scared', 'afraid', 'fearful', 'nervous', 'panicked', 'dread', 'hate', 'disgust'
];

/**
 * Intensity modifiers
 */
const INTENSITY_MODIFIERS = [
  'very', 'extremely', 'incredibly', 'really', 'so', 'too', 'absolutely',
  'completely', 'totally', 'utterly', 'deeply', 'intensely'
];

/**
 * Analyze sentiment of user input
 */
export const analyzeSentiment = (text: string): SentimentResult => {
  const lowerText = text.toLowerCase();
  let positiveScore = 0;
  let negativeScore = 0;
  let intensity = 0.5; // Default moderate intensity
  const detectedEmotions: string[] = [];
  
  // Check for positive indicators
  POSITIVE_INDICATORS.forEach(emotion => {
    if (lowerText.includes(emotion)) {
      positiveScore++;
      detectedEmotions.push(emotion);
      
      // Check for intensity modifiers
      const emotionIndex = lowerText.indexOf(emotion);
      const context = lowerText.substring(Math.max(0, emotionIndex - 20), emotionIndex + emotion.length + 20);
      if (INTENSITY_MODIFIERS.some(mod => context.includes(mod))) {
        intensity = Math.min(1, intensity + 0.2);
      }
    }
  });
  
  // Check for negative indicators
  NEGATIVE_INDICATORS.forEach(emotion => {
    if (lowerText.includes(emotion)) {
      negativeScore++;
      detectedEmotions.push(emotion);
      
      // Check for intensity modifiers
      const emotionIndex = lowerText.indexOf(emotion);
      const context = lowerText.substring(Math.max(0, emotionIndex - 20), emotionIndex + emotion.length + 20);
      if (INTENSITY_MODIFIERS.some(mod => context.includes(mod))) {
        intensity = Math.min(1, intensity + 0.2);
      }
    }
  });
  
  // Check for negation (e.g., "not good", "not happy")
  const negationPattern = /\b(not|no|never|nothing|nobody|nowhere)\s+\w+/gi;
  const negations = lowerText.match(negationPattern);
  if (negations) {
    // Negation can flip sentiment or indicate strong negative
    negativeScore += negations.length * 0.5;
  }
  
  // Calculate sentiment
  const totalScore = positiveScore + negativeScore;
  const netScore = positiveScore - negativeScore;
  
  let sentiment: Sentiment;
  let confidence = 0.5;
  
  if (totalScore === 0) {
    sentiment = 'neutral';
    confidence = 0.3;
  } else if (netScore > 2) {
    sentiment = intensity > 0.7 ? 'very_positive' : 'positive';
    confidence = Math.min(0.9, 0.5 + (netScore / 10));
  } else if (netScore > 0) {
    sentiment = 'positive';
    confidence = Math.min(0.8, 0.4 + (netScore / 10));
  } else if (netScore < -3 || intensity > 0.8) {
    sentiment = 'very_negative';
    confidence = Math.min(0.9, 0.6 + (Math.abs(netScore) / 10));
  } else if (netScore < 0) {
    sentiment = 'negative';
    confidence = Math.min(0.8, 0.4 + (Math.abs(netScore) / 10));
  } else {
    sentiment = 'neutral';
    confidence = 0.4;
  }
  
  // Check for crisis indicators (overrides sentiment)
  const crisisKeywords = ['suicide', 'kill', 'die', 'end my life', 'self harm'];
  if (crisisKeywords.some(keyword => lowerText.includes(keyword))) {
    sentiment = 'crisis';
    intensity = 1.0;
    confidence = 0.95;
  }
  
  return {
    sentiment,
    intensity,
    emotions: Array.from(new Set(detectedEmotions)), // Remove duplicates
    confidence
  };
};

/**
 * Get sentiment-appropriate response style
 */
export const getSentimentResponseStyle = (sentiment: Sentiment): {
  tone: string;
  approach: string;
  framework?: string;
} => {
  switch (sentiment) {
    case 'very_positive':
      return {
        tone: 'celebratory and encouraging',
        approach: 'validate success, reinforce positive patterns',
        framework: 'MI (Motivational Interviewing) - strengthen motivation'
      };
    case 'positive':
      return {
        tone: 'supportive and affirming',
        approach: 'acknowledge progress, explore what\'s working',
        framework: 'MI - build on strengths'
      };
    case 'neutral':
      return {
        tone: 'curious and exploratory',
        approach: 'gently probe deeper, offer support',
        framework: 'CBT - explore thoughts and feelings'
      };
    case 'negative':
      return {
        tone: 'empathetic and validating',
        approach: 'validate feelings, offer coping strategies',
        framework: 'CBT + DBT - cognitive reframing and distress tolerance'
      };
    case 'very_negative':
      return {
        tone: 'deeply empathetic and supportive',
        approach: 'prioritize validation, offer immediate coping tools',
        framework: 'DBT + ACT - distress tolerance and acceptance'
      };
    case 'crisis':
      return {
        tone: 'urgent and caring',
        approach: 'immediate safety, crisis resources',
        framework: 'Crisis intervention protocol'
      };
    default:
      return {
        tone: 'warm and supportive',
        approach: 'listen and understand',
        framework: 'Person-centered approach'
      };
  }
};
