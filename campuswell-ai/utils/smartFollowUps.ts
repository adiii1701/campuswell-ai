/**
 * Smart follow-up questions based on context
 */

import { AssessmentData, ConversationTurn } from '../types';

export interface FollowUpSuggestion {
  question: string;
  context: string;
  priority: 'high' | 'medium' | 'low';
}

/**
 * Generate smart follow-up questions based on conversation context
 */
export const generateSmartFollowUp = (
  userMessage: string,
  conversationHistory: ConversationTurn[],
  assessmentData: AssessmentData
): FollowUpSuggestion | null => {
  const lower = userMessage.toLowerCase();

  // If user mentions specific stressor
  if (lower.includes('presentation') || lower.includes('presenting')) {
    return {
      question: "When's your presentation? And what part feels most stressful - the preparation, speaking in front of people, or something else?",
      context: 'presentation_anxiety',
      priority: 'high'
    };
  }

  if (lower.includes('assignment') || lower.includes('homework') || lower.includes('essay')) {
    return {
      question: "What's the biggest challenge with this assignment - getting started, staying focused, or something else?",
      context: 'academic_task',
      priority: 'high'
    };
  }

  if (lower.includes('exam') || lower.includes('test') || lower.includes('midterm') || lower.includes('final')) {
    return {
      question: "How's your preparation going? Are you more worried about the material itself, or the test-taking situation?",
      context: 'exam_anxiety',
      priority: 'high'
    };
  }

  if (lower.includes('friend') || lower.includes('relationship') || lower.includes('roommate')) {
    return {
      question: "How long has this been going on? And have you been able to talk to them about how you're feeling?",
      context: 'relationship_issue',
      priority: 'high'
    };
  }

  if (lower.includes('sleep') || lower.includes('insomnia') || lower.includes('can\'t sleep')) {
    return {
      question: "What's your typical bedtime routine like? And what's usually on your mind when you can't sleep?",
      context: 'sleep_issue',
      priority: 'high'
    };
  }

  if (lower.includes('overwhelm') || lower.includes('too much') || lower.includes('can\'t handle')) {
    return {
      question: "What's the one thing that feels most urgent or pressing right now? Let's start there.",
      context: 'overwhelm',
      priority: 'high'
    };
  }

  if (lower.includes('lonely') || lower.includes('alone') || lower.includes('isolated')) {
    return {
      question: "Is this a new feeling, or have you been feeling disconnected for a while? What used to help you feel connected?",
      context: 'loneliness',
      priority: 'high'
    };
  }

  if (lower.includes('fail') || lower.includes('failing') || lower.includes('not good enough')) {
    return {
      question: "What would 'good enough' look like to you? Sometimes our standards are impossibly high.",
      context: 'perfectionism',
      priority: 'medium'
    };
  }

  if (lower.includes('tired') || lower.includes('exhausted') || lower.includes('no energy')) {
    return {
      question: "Is this physical tiredness, emotional exhaustion, or both? And how long have you been feeling this way?",
      context: 'fatigue',
      priority: 'medium'
    };
  }

  if (lower.includes('motivation') || lower.includes('don\'t care') || lower.includes('no point')) {
    return {
      question: "When did you start feeling this way? And what's something you used to enjoy that doesn't interest you anymore?",
      context: 'low_motivation',
      priority: 'medium'
    };
  }

  // If high stress from assessment
  if (assessmentData.stressLevel && assessmentData.stressLevel >= 4) {
    return {
      question: "What's contributing most to your stress right now - academics, relationships, future planning, or something else?",
      context: 'high_stress',
      priority: 'medium'
    };
  }

  // Default exploratory follow-up
  return {
    question: "Tell me more about that. What's that been like for you?",
    context: 'general_exploration',
    priority: 'low'
  };
};

/**
 * Generate validation statement based on what user shared
 */
export const generateValidation = (userMessage: string): string => {
  const lower = userMessage.toLowerCase();

  if (lower.includes('overwhelm') || lower.includes('too much')) {
    return "That sounds really overwhelming. It makes sense you'd feel that way with everything on your plate.";
  }

  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('nervous')) {
    return "I hear how anxious you're feeling. Anxiety can be exhausting, especially when it's constant.";
  }

  if (lower.includes('stress') || lower.includes('pressure')) {
    return "That's a lot of pressure to be under. Your stress response is your body trying to help you cope.";
  }

  if (lower.includes('tired') || lower.includes('exhausted')) {
    return "That exhaustion is real. When we're emotionally drained, everything feels harder.";
  }

  if (lower.includes('alone') || lower.includes('lonely') || lower.includes('isolated')) {
    return "Feeling isolated is really hard, especially when you're already struggling. Connection is a fundamental need.";
  }

  if (lower.includes('fail') || lower.includes('not good enough')) {
    return "Those thoughts are painful. It sounds like you're being really hard on yourself right now.";
  }

  if (lower.includes('sad') || lower.includes('depressed') || lower.includes('down')) {
    return "I'm sorry you're feeling this way. That heaviness is real, and it's okay to not be okay.";
  }

  // Default validation
  return "I hear you. What you're going through sounds really difficult.";
};

/**
 * Detect if user needs immediate practical help
 */
export const needsImmediateHelp = (userMessage: string): boolean => {
  const urgentPatterns = [
    'right now', 'immediately', 'urgent', 'asap', 'today',
    'tomorrow', 'tonight', 'this morning', 'in an hour',
    'deadline', 'due', 'have to', 'need to'
  ];

  const lower = userMessage.toLowerCase();
  return urgentPatterns.some(pattern => lower.includes(pattern));
};
