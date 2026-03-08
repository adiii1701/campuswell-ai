export type Sender = 'user' | 'bot';

export type ConversationStage =
  | 'initial'
  | 'awaitingAssessment'
  | 'inAssessment'
  | 'inScreening'
  | 'freeChat'
  | 'postAssessment';

export type ThemeMode = 'light' | 'dark';

export type MessageAction =
  | 'startAssessment'
  | 'freeChat'
  | 'viewResources'
  | 'continueChat'
  | 'startScreening'
  | 'skipScreening';

export interface MessageOption {
  text: string;
  value?: number | string;
  display?: string;
  action?: MessageAction;
}

export interface ChatMessage {
  text: string;
  sender: Sender;
  options?: MessageOption[] | null;
  timestamp: Date;
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssessmentData {
  currentQuestion?: string;
  academicYear?: number;
  age?: string;
  gender?: string;
  stressLevel?: number;
  anxietyLevel?: number;
  sleepQuality?: number;
  academicPressure?: number;
  socialSupport?: number;
  resourcesAccess?: string;
  totalQuestions?: number;
  currentQuestionIndex?: number;
  // GAD-7 (anxiety) items: 0–3 each
  gad1?: number;
  gad2?: number;
  gad3?: number;
  gad4?: number;
  gad5?: number;
  gad6?: number;
  gad7?: number;
  // PHQ-9 (depression) items: 0–3 each
  phq1?: number;
  phq2?: number;
  phq3?: number;
  phq4?: number;
  phq5?: number;
  phq6?: number;
  phq7?: number;
  phq8?: number;
  phq9?: number;
}

/**
 * User profile for personalization
 */
export interface UserProfile {
  // Preferences
  preferredName?: string;
  communicationStyle?: 'direct' | 'gentle' | 'supportive' | 'analytical';
  responseLength?: 'brief' | 'moderate' | 'detailed';
  
  // Patterns
  commonTopics?: string[]; // Topics they frequently discuss
  effectiveStrategies?: string[]; // Strategies that worked for them
  preferredActivities?: string[]; // Activities they enjoy (e.g., trekking, meditation)
  
  // Emotional patterns
  typicalSentiment?: 'positive' | 'neutral' | 'negative';
  stressTriggers?: string[];
  copingStrengths?: string[];
  
  // Therapeutic preferences
  preferredFrameworks?: ('CBT' | 'ACT' | 'DBT' | 'MI')[];
  frameworkEffectiveness?: Record<string, number>; // Track what works
  
  // Conversation history insights
  totalConversations?: number;
  averageSessionLength?: number;
  lastActiveDate?: Date;
  
  // Personal context
  timeOfDayPreference?: 'morning' | 'afternoon' | 'evening' | 'night';
  academicContext?: {
    major?: string;
    currentCourses?: string[];
    upcomingDeadlines?: string[];
  };
}

/**
 * Session-based conversation memory (resets on page reload)
 */
export interface ConversationMemory {
  topicsDiscussed: string[];
  adviceGiven: string[];
  strategiesSuggested: string[];
  emotionProgression: Array<{
    sentiment: string;
    intensity: number;
    timestamp: Date;
  }>;
  userConcerns: string[];
  askedForAdviceCount: number;
  lastValidationTurn?: number;
  activeActionPlan?: ActionPlan;
}

/**
 * Trackable action plan
 */
export interface ActionPlan {
  id: string;
  description: string;
  steps: string[];
  createdAt: Date;
  completedSteps: number[];
  userFeedback?: string;
}
