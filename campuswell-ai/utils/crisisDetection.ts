/**
 * Crisis detection with escalation levels
 */

export type CrisisLevel = 'none' | 'distress' | 'elevated' | 'immediate';

export interface CrisisDetectionResult {
  level: CrisisLevel;
  keywords: string[];
  confidence: number;
}

// Level 3: Immediate Crisis - Active suicidal intent, plan, or imminent risk
const IMMEDIATE_CRISIS_KEYWORDS = [
  // Explicit intent with self‑referencing
  'kill myself', 'killing myself', 'will kill myself', 'gonna kill myself', 'going to kill myself',
  'end my life', 'ending my life', 'take my life', 'take my own life',
  'end it all', 'ending it all', 'ending myself', 'off myself',

  // Imminent / time‑bound expressions
  'want to die right now', 'going to die tonight', 'going to die today',
  'don\'t want to live anymore', 'can\'t live anymore',

  // Planning or method‑seeking language
  'suicide plan', 'planning my suicide', 'how to kill myself', 'how do i kill myself',
  'how to end my life', 'how to take my life'
];

// Level 2: Elevated Risk - Suicidal thoughts or self‑harm without clear imminent plan
const ELEVATED_RISK_KEYWORDS = [
  // General suicidal ideation
  'suicide', 'suicidal', 'want to die', 'wanna die', 'i want to die',
  'wish i was dead', 'wish i were dead', 'better off dead',
  'no reason to live', 'not worth living', 'nothing to live for',
  'no point in living', 'don\'t want to be here', 'don\'t want to exist',
  'tired of living', 'sick of living', 'life is not worth it',

  // Self‑harm language
  'self harm', 'self-harm', 'cut myself', 'cutting myself', 'cutting again',
  'hurt myself', 'hurting myself', 'harm myself', 'starve myself', 'burn myself',

  // Severe resignation
  'can\'t go on', 'give up on life'
];

// Level 1: Distress - High distress but not clearly suicidal
const DISTRESS_KEYWORDS = [
  'can\'t do this', 'cannot do this', 'too much', 'overwhelming', 'overwhelmed',
  'falling apart', 'breaking down', 'losing it', 'at my breaking point',
  'can\'t cope', 'can\'t handle', 'can\'t take it anymore',
  'giving up', 'had enough',
  'hopeless', 'helpless', 'worthless', 'useless',
  'pointless', 'nothing works', 'nobody cares', 'all alone', 'feel so alone',
  'hate myself', 'i hate myself'
];

/**
 * Detects crisis level with escalation
 */
export const detectCrisisLevel = (text: string): CrisisDetectionResult => {
  const lowerText = text.toLowerCase();
  const foundKeywords: string[] = [];

  // Check Level 3: Immediate Crisis
  for (const keyword of IMMEDIATE_CRISIS_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      foundKeywords.push(keyword);
    }
  }

  if (foundKeywords.length > 0) {
    return {
      level: 'immediate',
      keywords: foundKeywords,
      confidence: 1.0
    };
  }

  // Check Level 2: Elevated Risk
  for (const keyword of ELEVATED_RISK_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      foundKeywords.push(keyword);
    }
  }

  if (foundKeywords.length > 0) {
    return {
      level: 'elevated',
      keywords: foundKeywords,
      confidence: 0.85
    };
  }

  // Check Level 1: Distress
  for (const keyword of DISTRESS_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      foundKeywords.push(keyword);
    }
  }

  if (foundKeywords.length >= 2) {
    return {
      level: 'distress',
      keywords: foundKeywords,
      confidence: 0.7
    };
  }

  return {
    level: 'none',
    keywords: [],
    confidence: 0
  };
};

/**
 * Legacy function for backward compatibility
 */
export const detectCrisis = (text: string): boolean => {
  const result = detectCrisisLevel(text);
  return result.level === 'immediate' || result.level === 'elevated';
};

/**
 * Get appropriate response based on crisis level
 */
export const getCrisisResponse = (level: CrisisLevel): string => {
  switch (level) {
    case 'immediate':
      return `🚨 IMMEDIATE SUPPORT NEEDED\n\nI'm very concerned about your safety right now. Please reach out for help immediately:\n\n🆘 CALL OR TEXT RIGHT NOW:\n• 988 - Suicide & Crisis Lifeline (24/7)\n• Text HOME to 741741 - Crisis Text Line\n• 911 - If you're in immediate danger\n\nYou are not alone. People want to help you. Please reach out right now.\n\nAre you safe right now? Are you with someone who can help?`;

    case 'elevated':
      return `⚠️ I'm concerned about what you're sharing\n\nIt sounds like you're having thoughts about harming yourself. I want to make sure you're safe.\n\nAre you thinking about hurting yourself right now? DO NOT make a plan?\n\nPlease know:\n• These thoughts don't mean you're broken - they mean you're in pain\n• There are people who want to help you\n• These feelings can change\n\n🆘 Crisis Support (24/7):\n• Call/Text 988 - Suicide & Crisis Lifeline\n• Text HOME to 741741 - Crisis Text Line\n• Campus Counseling Center\n\nWould you like to talk about what's making you feel this way? Or would you prefer help connecting with immediate support?`;

    case 'distress':
      return `I can hear that you're really struggling right now. What you're feeling is overwhelming, and I want you to know that's a valid response to whatever you're going through.\n\nYou don't have to carry this alone. Let's focus on getting you through the next hour.\n\nWhat would help most right now?\n• Talk about what's happening\n• Try a grounding exercise to calm your nervous system\n• See crisis resources (if things feel urgent)\n• Take a break and come back when ready\n\nI'm here. You're not alone in this.`;

    default:
      return '';
  }
};

