/**
 * Conversation Enhancement Utilities
 * Improves natural flow, detects conversation patterns, and provides better responses
 */

import { ConversationTurn, AssessmentData } from '../types';

export interface ConversationInsight {
  shouldCheckIn: boolean;
  shouldSummarize: boolean;
  shouldCelebrate: boolean;
  shouldInterrupt: boolean;
  detectedPattern?: 'spiraling' | 'avoidance' | 'progress' | 'stuck' | 'closure';
  suggestion?: string;
}

/**
 * Analyze conversation flow and provide insights
 */
export const analyzeConversationFlow = (
  conversationHistory: ConversationTurn[],
  startTime: Date
): ConversationInsight => {
  const insight: ConversationInsight = {
    shouldCheckIn: false,
    shouldSummarize: false,
    shouldCelebrate: false,
    shouldInterrupt: false,
  };

  const conversationDuration = Date.now() - startTime.getTime();
  const messageCount = conversationHistory.length;

  // Check if it's time for a mood check-in (after 15-20 minutes)
  if (conversationDuration > 15 * 60 * 1000 && conversationDuration < 20 * 60 * 1000) {
    insight.shouldCheckIn = true;
  }

  // Detect closure phrases
  const lastUserMessage = conversationHistory
    .filter(turn => turn.role === 'user')
    .slice(-1)[0]?.content.toLowerCase() || '';

  const closurePhrases = [
    'thanks', 'thank you', 'that helps', 'that helped', 'i feel better',
    'gotta go', 'have to go', 'bye', 'goodbye', 'see you', 'ttyl',
    'appreciate it', 'this was helpful'
  ];

  if (closurePhrases.some(phrase => lastUserMessage.includes(phrase))) {
    insight.shouldSummarize = true;
    insight.detectedPattern = 'closure';
  }

  // Detect progress/celebration moments
  const progressPhrases = [
    'i did it', 'i finished', 'i completed', 'it went well', 'it was good',
    'i passed', 'i succeeded', 'i made it', 'i got through it'
  ];

  if (progressPhrases.some(phrase => lastUserMessage.includes(phrase))) {
    insight.shouldCelebrate = true;
    insight.detectedPattern = 'progress';
  }

  // Detect spiraling (rapid distressed messages)
  const recentUserMessages = conversationHistory
    .filter(turn => turn.role === 'user')
    .slice(-3);

  if (recentUserMessages.length >= 3) {
    const distressKeywords = ['cant', 'can\'t', 'impossible', 'fail', 'never', 'always', 'nothing works', 'give up'];
    const distressCount = recentUserMessages.filter(msg =>
      distressKeywords.some(keyword => msg.content.toLowerCase().includes(keyword))
    ).length;

    if (distressCount >= 2) {
      insight.shouldInterrupt = true;
      insight.detectedPattern = 'spiraling';
    }
  }

  // Detect avoidance (vague, short responses repeatedly)
  const last3UserMessages = conversationHistory
    .filter(turn => turn.role === 'user')
    .slice(-3);

  if (last3UserMessages.length >= 3) {
    const vaguePhrases = ['idk', 'i don\'t know', 'not sure', 'maybe', 'i guess', 'whatever', 'fine', 'okay'];
    const vagueCount = last3UserMessages.filter(msg => {
      const lower = msg.content.toLowerCase();
      return vaguePhrases.some(phrase => lower === phrase || lower.includes(phrase)) && msg.content.length < 30;
    }).length;

    if (vagueCount >= 2) {
      insight.detectedPattern = 'avoidance';
    }
  }

  // Detect stuck pattern (asking same question repeatedly)
  if (messageCount > 10) {
    const userMessages = conversationHistory
      .filter(turn => turn.role === 'user')
      .map(turn => turn.content.toLowerCase());

    const repeatedTopics = userMessages.filter((msg, idx) =>
      userMessages.slice(idx + 1).some(laterMsg =>
        msg.length > 10 && laterMsg.includes(msg.slice(0, 20))
      )
    );

    if (repeatedTopics.length >= 2) {
      insight.detectedPattern = 'stuck';
    }
  }

  return insight;
};

/**
 * Generate mood check-in message
 */
export const generateMoodCheckIn = (): string => {
  return `⏰ Quick Check-In\n\nWe've been talking for a bit now. How are you feeling compared to when we started?\n\nTake a moment to notice - has anything shifted for you?`;
};

/**
 * Generate celebration message for progress
 */
export const generateCelebration = (userMessage: string): string => {
  const celebrations = [
    `That's amazing! You did it! 🎉\n\nRemember when you were worried about this? You worked through that anxiety and succeeded. That takes real courage.\n\nThis is proof that you CAN handle difficult things, even when they feel overwhelming at first. Hold onto this moment - you'll need to remember it next time you're anxious about something.\n\nHow do you feel now that it's done?`,
    
    `I'm so proud of you! 🌟\n\nYou showed up, you tried, and you made it through. That's not nothing - that's everything.\n\nYour anxiety tried to tell you that you couldn't do it, but you proved it wrong. Remember this feeling. You're stronger than your worries.\n\nWhat helped you get through it?`,
    
    `Yes! You did it! 💪\n\nThis is a big deal. You faced something that scared you, and you came out the other side. That's growth.\n\nNext time you're anxious about something, remember today. Remember that you're capable, even when it doesn't feel like it.\n\nWhat's one thing you learned from this experience?`
  ];

  return celebrations[Math.floor(Math.random() * celebrations.length)];
};

/**
 * Generate interruption for spiraling
 */
export const generateSpiralInterruption = (): string => {
  return `🛑 Let's pause for a moment\n\nI can see you're really struggling right now, and your thoughts are moving fast. When we're overwhelmed, our minds can spiral into worst-case scenarios.\n\nBefore we continue, let's ground you in the present moment. This will help you think more clearly.\n\nCan you do a quick 30-second exercise with me? It really helps.`;
};

/**
 * Generate response for avoidance pattern
 */
export const generateAvoidanceResponse = (): string => {
  return `I notice you're keeping things pretty surface-level, and that's completely okay. Sometimes it's hard to open up, especially about things that feel vulnerable.\n\nThere's no pressure to share more than you're comfortable with. But if there IS something specific weighing on you that you're not quite ready to say out loud, I want you to know - I'm here, and this is a safe space.\n\nWould you like to:\n• Keep things general for now\n• Try talking about what's really on your mind\n• Take a break and come back later`;
};

/**
 * Generate response for stuck pattern
 */
export const generateStuckResponse = (topic: string): string => {
  return `I've noticed we keep coming back to ${topic}. This seems to be really weighing on you, and I want to make sure we're actually helping, not just circling.\n\nLet's try a different approach. Instead of talking about the problem, let's focus on one small, concrete step you could take in the next 24 hours.\n\nWhat's ONE tiny thing you could do tomorrow that might help with this, even just a little?`;
};

/**
 * Generate session summary
 */
export const generateSessionSummary = (
  conversationHistory: ConversationTurn[],
  assessmentData: AssessmentData
): string => {
  // Extract key topics discussed
  const userMessages = conversationHistory
    .filter(turn => turn.role === 'user')
    .map(turn => turn.content);

  const topics: string[] = [];
  const topicKeywords = {
    'stress': ['stress', 'stressed', 'overwhelming', 'overwhelmed', 'pressure'],
    'anxiety': ['anxiety', 'anxious', 'worried', 'worry', 'nervous'],
    'sleep': ['sleep', 'insomnia', 'tired', 'exhausted', 'rest'],
    'academic': ['assignment', 'exam', 'test', 'presentation', 'deadline', 'grade'],
    'social': ['friend', 'lonely', 'alone', 'isolated', 'relationship'],
    'depression': ['depressed', 'sad', 'hopeless', 'empty', 'numb']
  };

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (userMessages.some(msg =>
      keywords.some(keyword => msg.toLowerCase().includes(keyword))
    )) {
      topics.push(topic);
    }
  }

  let summary = `📝 Session Summary\n\n`;

  if (topics.length > 0) {
    summary += `Today we discussed:\n`;
    topics.forEach(topic => {
      summary += `• ${topic.charAt(0).toUpperCase() + topic.slice(1)} management\n`;
    });
    summary += `\n`;
  }

  summary += `Your key insights:\n`;
  
  if (assessmentData.stressLevel && assessmentData.stressLevel >= 4) {
    summary += `• Your stress level is high right now - that's real and valid\n`;
  }
  
  if (assessmentData.anxietyLevel && assessmentData.anxietyLevel >= 4) {
    summary += `• Anxiety is showing up frequently for you\n`;
  }
  
  if (assessmentData.socialSupport && assessmentData.socialSupport <= 2) {
    summary += `• Building stronger social connections could really help\n`;
  }

  summary += `\n💡 Remember:\n`;
  summary += `• Your feelings are valid responses to real challenges\n`;
  summary += `• Small steps are still progress\n`;
  summary += `• You don't have to handle everything alone\n`;
  summary += `• These patterns can shift with the right support\n\n`;
  
  summary += `🆘 If you need immediate help: Call/text 988 or text HOME to 741741\n\n`;
  summary += `Come back anytime you need support. You've got this! 💙`;

  return summary;
};

/**
 * Detect if user is expressing gratitude or ending conversation
 */
export const isEndingConversation = (message: string): boolean => {
  const lower = message.toLowerCase().trim();
  const endPhrases = [
    'thanks', 'thank you', 'thx', 'ty', 'appreciate', 
    'that helps', 'that helped', 'i feel better', 'feeling better',
    'gotta go', 'have to go', 'need to go', 'bye', 'goodbye', 
    'see you', 'later', 'ttyl', 'talk later'
  ];

  return endPhrases.some(phrase => lower.includes(phrase));
};

/**
 * Generate progress acknowledgment
 */
export const generateProgressAcknowledgment = (
  initialSentiment: string,
  currentSentiment: string
): string => {
  if (currentSentiment === 'positive' || currentSentiment === 'very_positive') {
    return `I can hear that you're feeling better than when we started. That's real progress! What do you think helped shift things for you?`;
  } else if (currentSentiment === 'neutral' && initialSentiment === 'negative') {
    return `It sounds like you're feeling a bit more settled than when we began. Even small shifts matter. What's feeling different for you now?`;
  } else {
    return `I know talking about difficult things can sometimes feel harder before it feels better. That's completely normal. Would you like to try a grounding exercise, or keep processing what you're feeling?`;
  }
};
