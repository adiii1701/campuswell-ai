import { UserProfile, ConversationTurn } from '../types';
import { SentimentResult } from './sentimentAnalysis';
import { extractTopic } from './intentDetection';

/**
 * Initialize or update user profile
 */
export const initializeProfile = (): UserProfile => {
  return {
    communicationStyle: 'supportive',
    responseLength: 'moderate',
    commonTopics: [],
    effectiveStrategies: [],
    preferredActivities: [],
    stressTriggers: [],
    copingStrengths: [],
    preferredFrameworks: [],
    frameworkEffectiveness: {},
    totalConversations: 0,
    averageSessionLength: 0,
    lastActiveDate: new Date()
  };
};

/**
 * Update profile based on conversation
 */
export const updateProfileFromConversation = (
  profile: UserProfile,
  conversationHistory: ConversationTurn[],
  sentiment: SentimentResult,
  currentMessage: string
): UserProfile => {
  const updated = { ...profile };
  
  // Track topics
  const topic = extractTopic(currentMessage);
  if (topic && !updated.commonTopics?.includes(topic)) {
    updated.commonTopics = [...(updated.commonTopics || []), topic];
  }
  
  // Track sentiment patterns
  if (sentiment.sentiment !== 'neutral' && sentiment.sentiment !== 'crisis') {
    updated.typicalSentiment = sentiment.sentiment === 'very_positive' || sentiment.sentiment === 'positive' 
      ? 'positive' 
      : 'negative';
  }
  
  // Detect preferred activities
  const lowerMessage = currentMessage.toLowerCase();
  const activities = ['trekking', 'hiking', 'walking', 'exercise', 'meditation', 'yoga', 'reading', 'music', 'art', 'writing'];
  activities.forEach(activity => {
    if (lowerMessage.includes(activity) && !updated.preferredActivities?.includes(activity)) {
      updated.preferredActivities = [...(updated.preferredActivities || []), activity];
    }
  });
  
  // Update conversation stats
  updated.totalConversations = (updated.totalConversations || 0) + 1;
  updated.lastActiveDate = new Date();
  
  // Estimate session length (rough calculation)
  if (conversationHistory.length > 0) {
    const avgLength = conversationHistory.length;
    updated.averageSessionLength = Math.round(
      ((updated.averageSessionLength || 0) * (updated.totalConversations || 1) + avgLength) / 
      ((updated.totalConversations || 0) + 1)
    );
  }
  
  return updated;
};

/**
 * Infer communication style from user messages
 */
export const inferCommunicationStyle = (conversationHistory: ConversationTurn[]): UserProfile['communicationStyle'] => {
  if (conversationHistory.length < 3) return 'supportive';
  
  const userMessages = conversationHistory
    .filter(turn => turn.role === 'user')
    .map(turn => turn.content.toLowerCase());
  
  const avgLength = userMessages.reduce((sum, msg) => sum + msg.length, 0) / userMessages.length;
  
  // Direct style: short, to-the-point messages
  if (avgLength < 30) return 'direct';
  
  // Analytical style: longer, detailed messages
  if (avgLength > 100) return 'analytical';
  
  // Gentle style: uses soft language, questions
  const gentleIndicators = ['maybe', 'perhaps', 'might', 'could', 'wondering', 'think'];
  if (gentleIndicators.some(indicator => userMessages.some(msg => msg.includes(indicator)))) {
    return 'gentle';
  }
  
  return 'supportive';
};

/**
 * Get personalized greeting based on profile
 */
export const getPersonalizedGreeting = (profile: UserProfile): string => {
  const name = profile.preferredName ? `, ${profile.preferredName}` : '';
  
  if (profile.lastActiveDate && profile.totalConversations && profile.totalConversations > 1) {
    const daysSince = Math.floor(
      (new Date().getTime() - new Date(profile.lastActiveDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSince === 0) {
      return `Hey${name}! Welcome back. I'm here to continue supporting you. How are you feeling today?`;
    } else if (daysSince === 1) {
      return `Hi${name}! It's good to see you again. How have things been since yesterday?`;
    } else if (daysSince < 7) {
      return `Hey${name}! Welcome back. How are you doing today?`;
    }
  }
  
  // More welcoming, less formal greeting for first-time users
  const greetings = [
    `Hey there${name}! I'm CampusWell, and I'm here for you—whether you're stressed, anxious, overwhelmed, or just need someone to talk to. Everything we discuss stays between us.\n\nHow are you doing today, really?`,
    
    `Hi${name}! I'm CampusWell, your personal mental health companion. I'm here to listen, support, and help you navigate whatever you're going through. This is a safe, confidential space.\n\nWhat's on your mind today?`,
    
    `Welcome${name}! I'm CampusWell, and I'm here to support you with stress, anxiety, academic pressure, or anything else on your mind. Everything you share is completely confidential.\n\nHow are you feeling right now?`
  ];
  
  return greetings[Math.floor(Math.random() * greetings.length)];
};

/**
 * Get personalized response style instructions
 */
export const getPersonalizedStyleInstructions = (profile: UserProfile): string => {
  let instructions = '';
  
  // Communication style
  switch (profile.communicationStyle) {
    case 'direct':
      instructions += 'User prefers direct, concise communication. Be brief and to-the-point. Avoid lengthy explanations. ';
      break;
    case 'gentle':
      instructions += 'User prefers gentle, soft communication. Use warm, non-pushy language. Be patient and understanding. ';
      break;
    case 'analytical':
      instructions += 'User prefers detailed, analytical communication. Provide thorough explanations and reasoning. ';
      break;
    default:
      instructions += 'Use supportive, empathetic communication. ';
  }
  
  // Response length
  switch (profile.responseLength) {
    case 'brief':
      instructions += 'Keep responses short (2-3 sentences). ';
      break;
    case 'detailed':
      instructions += 'Provide detailed, comprehensive responses (4-6 sentences with examples). ';
      break;
    default:
      instructions += 'Use moderate response length (3-4 sentences). ';
  }
  
  // Preferred activities
  if (profile.preferredActivities && profile.preferredActivities.length > 0) {
    instructions += `User enjoys: ${profile.preferredActivities.join(', ')}. Reference these when suggesting coping strategies. `;
  }
  
  // Effective strategies
  if (profile.effectiveStrategies && profile.effectiveStrategies.length > 0) {
    instructions += `Strategies that have worked for this user: ${profile.effectiveStrategies.join(', ')}. Build on these. `;
  }
  
  // Common topics
  if (profile.commonTopics && profile.commonTopics.length > 0) {
    instructions += `User frequently discusses: ${profile.commonTopics.join(', ')}. Be aware of these patterns. `;
  }
  
  return instructions.trim();
};
