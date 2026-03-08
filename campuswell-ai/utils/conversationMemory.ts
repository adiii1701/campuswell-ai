import { ConversationMemory, ActionPlan } from '../types';

/**
 * Initialize empty conversation memory for new session
 */
export const initializeMemory = (): ConversationMemory => {
  return {
    topicsDiscussed: [],
    adviceGiven: [],
    strategiesSuggested: [],
    emotionProgression: [],
    userConcerns: [],
    askedForAdviceCount: 0,
  };
};

/**
 * Check if we've already discussed this topic
 */
export const hasDiscussedTopic = (memory: ConversationMemory, topic: string): boolean => {
  return memory.topicsDiscussed.some(t => 
    t.toLowerCase().includes(topic.toLowerCase()) || 
    topic.toLowerCase().includes(t.toLowerCase())
  );
};

/**
 * Check if we've already given this advice
 */
export const hasGivenAdvice = (memory: ConversationMemory, advice: string): boolean => {
  return memory.adviceGiven.some(a => 
    a.toLowerCase().includes(advice.toLowerCase()) ||
    advice.toLowerCase().includes(a.toLowerCase())
  );
};

/**
 * Add topic to memory
 */
export const recordTopic = (memory: ConversationMemory, topic: string): ConversationMemory => {
  if (!hasDiscussedTopic(memory, topic)) {
    return {
      ...memory,
      topicsDiscussed: [...memory.topicsDiscussed, topic],
    };
  }
  return memory;
};

/**
 * Record advice given
 */
export const recordAdvice = (memory: ConversationMemory, advice: string): ConversationMemory => {
  return {
    ...memory,
    adviceGiven: [...memory.adviceGiven, advice],
  };
};

/**
 * Track emotion over time
 */
export const recordEmotion = (
  memory: ConversationMemory,
  sentiment: string,
  intensity: number
): ConversationMemory => {
  return {
    ...memory,
    emotionProgression: [
      ...memory.emotionProgression,
      { sentiment, intensity, timestamp: new Date() }
    ].slice(-10), // Keep last 10
  };
};

/**
 * Detect if emotion is getting worse
 */
export const isEmotionDeteriorating = (memory: ConversationMemory): boolean => {
  if (memory.emotionProgression.length < 3) return false;
  
  const recent = memory.emotionProgression.slice(-3);
  const sentimentScores = recent.map(e => {
    if (e.sentiment === 'very_negative' || e.sentiment === 'crisis') return -2;
    if (e.sentiment === 'negative') return -1;
    if (e.sentiment === 'neutral') return 0;
    if (e.sentiment === 'positive') return 1;
    return 2;
  });
  
  // Check if trend is downward
  return sentimentScores[2] < sentimentScores[1] && sentimentScores[1] < sentimentScores[0];
};

/**
 * Detect if user is stuck (same concern multiple times)
 */
export const isUserStuck = (memory: ConversationMemory): boolean => {
  if (memory.userConcerns.length < 3) return false;
  
  const recent = memory.userConcerns.slice(-3);
  const uniqueConcerns = new Set(recent.map(c => c.toLowerCase()));
  
  // If last 3 concerns are essentially the same topic
  return uniqueConcerns.size === 1;
};

/**
 * Get emotion trend description
 */
export const getEmotionTrend = (memory: ConversationMemory): string | null => {
  if (memory.emotionProgression.length < 2) return null;
  
  const recent = memory.emotionProgression.slice(-3);
  const avgIntensity = recent.reduce((sum, e) => sum + e.intensity, 0) / recent.length;
  
  if (isEmotionDeteriorating(memory)) {
    return 'getting more distressed';
  }
  
  const first = recent[0];
  const last = recent[recent.length - 1];
  
  if (last.intensity < first.intensity - 0.2) {
    return 'feeling a bit calmer';
  }
  
  if (avgIntensity > 0.7) {
    return 'consistently high distress';
  }
  
  return null;
};

/**
 * Create a new action plan
 */
export const createActionPlan = (
  description: string,
  steps: string[]
): ActionPlan => {
  return {
    id: `plan_${Date.now()}`,
    description,
    steps,
    createdAt: new Date(),
    completedSteps: [],
  };
};

/**
 * Record user concern/issue
 */
export const recordConcern = (memory: ConversationMemory, concern: string): ConversationMemory => {
  return {
    ...memory,
    userConcerns: [...memory.userConcerns, concern].slice(-5), // Keep last 5
  };
};
