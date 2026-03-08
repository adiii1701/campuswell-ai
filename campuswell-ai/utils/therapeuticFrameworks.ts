/**
 * Enhanced therapeutic framework integration
 * Provides framework-specific techniques and approaches
 */

export type TherapeuticFramework = 'CBT' | 'ACT' | 'DBT' | 'MI' | 'Mindfulness' | 'Integrated';

export interface FrameworkTechnique {
  name: string;
  description: string;
  steps: string[];
  whenToUse: string;
  example: string;
}

/**
 * CBT (Cognitive Behavioral Therapy) Techniques
 */
export const CBT_TECHNIQUES: FrameworkTechnique[] = [
  {
    name: 'Thought Record',
    description: 'Identify and challenge negative thought patterns',
    steps: [
      'Identify the situation that triggered the thought',
      'Write down the automatic thought',
      'Note the emotion and intensity (0-10)',
      'Identify cognitive distortions (all-or-nothing, catastrophizing, etc.)',
      'Challenge the thought with evidence',
      'Develop a balanced, realistic thought',
      'Re-rate emotion intensity'
    ],
    whenToUse: 'When experiencing negative thoughts, anxiety, or depression',
    example: 'Instead of "I\'ll definitely fail this presentation," reframe to "I\'ve prepared, and even if it\'s not perfect, I can handle it."'
  },
  {
    name: 'Behavioral Activation',
    description: 'Increase engagement in positive activities to improve mood',
    steps: [
      'Identify activities you used to enjoy',
      'Start with small, achievable activities',
      'Schedule them in your calendar',
      'Track mood before and after',
      'Gradually increase activity level'
    ],
    whenToUse: 'When feeling depressed, unmotivated, or withdrawn',
    example: 'Even if you don\'t feel like it, going for that trek can boost your mood through movement and nature.'
  },
  {
    name: 'Problem-Solving',
    description: 'Systematic approach to address challenges',
    steps: [
      'Define the problem clearly',
      'Brainstorm possible solutions',
      'Evaluate pros and cons of each',
      'Choose the best solution',
      'Create an action plan',
      'Implement and review'
    ],
    whenToUse: 'When facing specific challenges or decisions',
    example: 'Break down presentation stress: What exactly worries you? Preparation? Performance? Audience? Address each specifically.'
  }
];

/**
 * ACT (Acceptance and Commitment Therapy) Techniques
 */
export const ACT_TECHNIQUES: FrameworkTechnique[] = [
  {
    name: 'Cognitive Defusion',
    description: 'Observe thoughts without being controlled by them',
    steps: [
      'Notice the thought: "I\'m having the thought that..."',
      'Label it: "This is anxiety" or "This is worry"',
      'Thank your mind: "Thanks, mind, for trying to protect me"',
      'Let it pass like a cloud in the sky',
      'Return to the present moment'
    ],
    whenToUse: 'When thoughts feel overwhelming or controlling',
    example: 'Instead of fighting "I\'m going to mess up," notice it: "I\'m having the thought that I\'ll mess up. That\'s just a thought, not a fact."'
  },
  {
    name: 'Values Clarification',
    description: 'Connect with what truly matters to you',
    steps: [
      'Identify your core values (growth, connection, authenticity, etc.)',
      'Rate how aligned your actions are with values',
      'Choose actions that move you toward values',
      'Take committed action despite discomfort'
    ],
    whenToUse: 'When feeling lost, unmotivated, or disconnected',
    example: 'If learning and growth matter to you, the presentation is an opportunity to live that value, even if it\'s uncomfortable.'
  },
  {
    name: 'Present Moment Awareness',
    description: 'Ground yourself in the here and now',
    steps: [
      'Notice 5 things you can see',
      'Notice 4 things you can touch',
      'Notice 3 things you can hear',
      'Notice 2 things you can smell',
      'Notice 1 thing you can taste'
    ],
    whenToUse: 'When feeling anxious, overwhelmed, or stuck in thoughts',
    example: 'Before your presentation, ground yourself: "I see the presentation screen, I feel my feet on the floor, I hear the room..."'
  }
];

/**
 * DBT (Dialectical Behavior Therapy) Techniques
 */
export const DBT_TECHNIQUES: FrameworkTechnique[] = [
  {
    name: 'TIPP (Temperature, Intense Exercise, Paced Breathing, Paired Muscle Relaxation)',
    description: 'Quick physiological regulation for intense emotions',
    steps: [
      'Temperature: Splash cold water on face or hold ice',
      'Intense Exercise: 10 jumping jacks or run in place',
      'Paced Breathing: Slow, deep breaths',
      'Paired Muscle Relaxation: Tense and release muscles'
    ],
    whenToUse: 'During crisis, panic, or overwhelming emotions',
    example: 'Feeling panicked before presentation? Splash cold water, do 10 jumping jacks, then breathe slowly.'
  },
  {
    name: 'Wise Mind',
    description: 'Balance emotional and rational mind',
    steps: [
      'Recognize emotional mind (feelings driving)',
      'Recognize reasonable mind (logic driving)',
      'Find the middle path: Wise Mind',
      'Make decisions from Wise Mind'
    ],
    whenToUse: 'When emotions feel too intense or logic feels too cold',
    example: 'Emotional mind says "I can\'t do this!" Reasonable mind says "I\'ve prepared." Wise mind: "I feel scared AND I\'m capable."'
  },
  {
    name: 'DEAR MAN (Assertiveness)',
    description: 'Communicate needs effectively',
    steps: [
      'Describe the situation objectively',
      'Express your feelings',
      'Assert your needs',
      'Reinforce why it matters',
      'Stay Mindful',
      'Appear confident',
      'Negotiate if needed'
    ],
    whenToUse: 'When needing to set boundaries or ask for help',
    example: 'Ask professor for extension: "I\'ve been struggling with stress (Describe), I feel overwhelmed (Express), I need an extra day (Assert)..."'
  }
];

/**
 * MI (Motivational Interviewing) Techniques
 */
export const MI_TECHNIQUES: FrameworkTechnique[] = [
  {
    name: 'Open-Ended Questions',
    description: 'Explore motivation and ambivalence',
    steps: [
      'Ask "what" and "how" questions',
      'Avoid "why" (can feel judgmental)',
      'Explore both sides of ambivalence',
      'Listen for change talk'
    ],
    whenToUse: 'When exploring motivation or resistance',
    example: 'Instead of "Why don\'t you practice more?" ask "What would help you feel more prepared?"'
  },
  {
    name: 'Reflective Listening',
    description: 'Show understanding and encourage exploration',
    steps: [
      'Listen for meaning behind words',
      'Reflect back what you hear',
      'Use simple, complex, or amplified reflections',
      'Check for accuracy'
    ],
    whenToUse: 'Throughout conversation to build rapport',
    example: 'User: "I\'m stressed." You: "It sounds like you\'re feeling a lot of pressure right now."'
  },
  {
    name: 'Change Talk',
    description: 'Elicit and strengthen motivation for change',
    steps: [
      'Listen for desire, ability, reasons, need for change',
      'Reflect and amplify change talk',
      'Explore values that support change',
      'Support self-efficacy'
    ],
    whenToUse: 'When user shows ambivalence or resistance',
    example: 'User: "I know I should practice but..." You: "You mentioned you know you should practice - what makes that important to you?"'
  }
];

/**
 * Get appropriate technique based on situation
 */
export const getTechniqueForSituation = (
  situation: string,
  framework?: TherapeuticFramework
): FrameworkTechnique | null => {
  const lowerSituation = situation.toLowerCase();
  
  // Crisis/Intense emotions → DBT
  if (lowerSituation.includes('panic') || lowerSituation.includes('overwhelmed') || lowerSituation.includes('crisis')) {
    return DBT_TECHNIQUES[0]; // TIPP
  }
  
  // Negative thoughts → CBT
  if (lowerSituation.includes('thought') || lowerSituation.includes('worry') || lowerSituation.includes('anxious thought')) {
    return CBT_TECHNIQUES[0]; // Thought Record
  }
  
  // Acceptance needed → ACT
  if (lowerSituation.includes('can\'t control') || lowerSituation.includes('fighting') || lowerSituation.includes('struggling with feelings')) {
    return ACT_TECHNIQUES[0]; // Cognitive Defusion
  }
  
  // Motivation/Change → MI
  if (lowerSituation.includes('should') || lowerSituation.includes('want to but') || lowerSituation.includes('motivation')) {
    return MI_TECHNIQUES[2]; // Change Talk
  }
  
  // Default based on framework preference
  if (framework === 'CBT') return CBT_TECHNIQUES[0];
  if (framework === 'ACT') return ACT_TECHNIQUES[0];
  if (framework === 'DBT') return DBT_TECHNIQUES[0];
  if (framework === 'MI') return MI_TECHNIQUES[0];
  
  return null;
};

/**
 * Get framework-specific language and approach
 */
export const getFrameworkGuidance = (framework: TherapeuticFramework, context: string): string => {
  switch (framework) {
    case 'CBT':
      return `Using CBT approach: Help identify the thought pattern, challenge cognitive distortions, and develop balanced thinking. Focus on the connection between thoughts, feelings, and behaviors.`;
    
    case 'ACT':
      return `Using ACT approach: Help accept difficult feelings without fighting them, clarify values, and take committed action. Emphasize present-moment awareness and cognitive defusion.`;
    
    case 'DBT':
      return `Using DBT approach: Provide distress tolerance skills, emotion regulation techniques, and validation. Balance acceptance with change. Use dialectical thinking.`;
    
    case 'MI':
      return `Using MI approach: Use open-ended questions, reflective listening, and explore ambivalence. Support self-efficacy and elicit change talk. Avoid being directive.`;
    
    case 'Mindfulness':
      return `Using Mindfulness approach: Guide present-moment awareness, non-judgmental observation, and acceptance. Use grounding techniques and breathing exercises.`;
    
    case 'Integrated':
      return `Using integrated approach: Combine CBT (thought work), ACT (acceptance), DBT (emotion regulation), and MI (motivation) as appropriate. Match technique to user's immediate need.`;
    
    default:
      return `Use person-centered, empathetic approach with evidence-based techniques.`;
  }
};
