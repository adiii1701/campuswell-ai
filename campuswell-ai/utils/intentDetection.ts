import didYouMean, { ReturnTypeEnums, ThresholdTypeEnums } from 'didyoumean2';

/**
 * Common spelling variations and corrections
 */
const SPELLING_CORRECTIONS: Record<string, string> = {
  // Typos and near-miss spellings
  trecking: 'trekking',
  treking: 'trekking',
  stresed: 'stressed',
  stresedout: 'stressed',
  anxius: 'anxious',
  anx: 'anxious',
  depresed: 'depressed',
  depresd: 'depressed',
  exersize: 'exercise',
  meditate: 'meditation',
  brething: 'breathing',
  relaxig: 'relaxation',

  // Texting/Gen Z shorthand → standard words
  u: 'you',
  ur: 'your',
  'u r': 'you are',
  rly: 'really',
  rlly: 'really',
  btw: 'by the way',
  tbh: 'to be honest',
  idk: "i don't know",
  idc: "i don't care",
  omg: 'oh my god',
  omfg: 'oh my god',
  pls: 'please',
  plz: 'please',
  thx: 'thanks',
  'tysm': 'thank you so much',
  'ty': 'thank you',
  'lmk': 'let me know',
  'kinda': 'kind of',
  'sorta': 'sort of',

  // Common missing-apostrophe forms
  im: "i'm",
  dont: "don't",
  cant: "can't",
  wont: "won't",
  didnt: "didn't",
  isnt: "isn't",
  wasnt: "wasn't",
  arent: "aren't",
  couldnt: "couldn't",
  wouldnt: "wouldn't",
};

/**
 * Normalize common spelling mistakes in user input
 */
export const normalizeSpelling = (text: string): string => {
  let normalized = text.toLowerCase();
  
  // Apply spelling corrections
  Object.entries(SPELLING_CORRECTIONS).forEach(([wrong, correct]) => {
    const regex = new RegExp(`\\b${wrong}\\b`, 'gi');
    normalized = normalized.replace(regex, correct);
  });

  const vocabulary: string[] = [
    'stress', 'stressed', 'anxiety', 'anxious', 'worried', 'worry', 'panic', 'nervous',
    'depressed', 'depression', 'sad', 'lonely', 'overwhelmed', 'burnout', 'exhausted',
    'sleep', 'insomnia', 'restless', 'irritable', 'focus', 'concentration',
    'presentation', 'interview', 'exam', 'test', 'assignment', 'homework', 'deadline',
    'project', 'grades', 'gpa', 'academic', 'college', 'campus', 'university',
    'career', 'future', 'graduation', 'job', 'work',
    'friend', 'family', 'relationship', 'support',
    'help', 'advice', 'coping', 'technique', 'resources', 'therapy', 'counseling',
    'breathe', 'breathing', 'grounding', 'mindfulness',
  ];

  const corrected = normalized
    .split(/\s+/)
    .map(token => {
      const clean = token.replace(/[^a-z']/g, '');
      if (clean.length < 4) return token;

      const match = didYouMean(clean, vocabulary, {
        thresholdType: ThresholdTypeEnums.SIMILARITY,
        threshold: 0.72,
        returnType: ReturnTypeEnums.FIRST_CLOSEST_MATCH,
      }) as string | null;

      if (!match || match === clean) return token;
      return token.replace(clean, match);
    })
    .join(' ');

  return corrected;
};

/**
 * Detect if user is asking for help/advice
 */
export const isAskingForHelp = (text: string): boolean => {
  const normalized = normalizeSpelling(text.toLowerCase());
  
  const helpPatterns = [
    'what should i do',
    'what can i do',
    'how can i',
    'how do i',
    'help me',
    'tell me what to do',
    'let me know what to do',
    'what to do',
    'give me advice',
    'need advice',
    'need help',
    'need some help',
    'need some advice',
    'please help',
    'plz help',
    'help pls',
    "i don't know what to do",
    "idk what to do",
    'suggest',
    'recommend',
    'what would you do',
    'how should i',
    'tips',
    'strategies',
    'coping',
    'deal with',
    'handle',
    'manage',
  ];
  
  return helpPatterns.some(pattern => normalized.includes(pattern));
};

/**
 * Detect if user is sharing information (not asking for help)
 */
export const isSharingInfo = (text: string): boolean => {
  const normalized = normalizeSpelling(text.toLowerCase());
  
  const sharingPatterns = [
    'i am',
    'i\'m',
    'i feel',
    'i have',
    'i was',
    'i went',
    'my',
    'me and',
    'i and',
  ];
  
  return sharingPatterns.some(pattern => normalized.includes(pattern));
};

/**
 * Check if user is expressing gratitude or satisfaction (short acknowledgment)
 */
export const isExpressingGratitude = (text: string): boolean => {
  const gratitudePatterns = [
    'thanks', 'thank you', 'thx', 'ty', 'appreciate',
    'that helps', 'that helped', 'this helps', 'helpful',
    'got it', 'makes sense', 'i see', 'okay', 'ok',
    'good to know', 'understood', 'cool', 'alright', 'nice'
  ];
  
  const lowerText = text.toLowerCase().trim();
  
  // Check if it's a short message (likely just acknowledgment)
  if (lowerText.length < 40) {
    return gratitudePatterns.some(pattern => lowerText.includes(pattern));
  }
  
  return false;
};

/**
 * Extract the main topic/issue from user input
 */
export const extractTopic = (text: string): string | null => {
  const normalized = normalizeSpelling(text);
  
  // Common stress/anxiety topics
  const topics = [
    'presentation', 'exam', 'test', 'assignment', 'homework',
    'stress', 'stressed', 'anxiety', 'anxious', 'worried', 'worry',
    'depressed', 'sad', 'lonely', 'overwhelmed', 'tired', 'exhausted',
    'sleep', 'insomnia', 'relationship', 'friend', 'family', 'parent',
    'academic', 'grades', 'gpa', 'deadline', 'project',
    'work', 'job', 'career', 'future', 'graduation',
  ];
  
  for (const topic of topics) {
    if (normalized.includes(topic)) {
      return topic;
    }
  }
  
  return null;
};
