import nlp from 'compromise';
import Sentiment from 'sentiment';

const sentimentAnalyzer = new Sentiment();

/**
 * Enhanced NLP analysis using compromise library
 */
export const analyzeWithNLP = (text: string) => {
  const doc = nlp(text);
  
  // Extract entities and patterns
  const verbs = doc.verbs().out('array');
  const adjectives = doc.adjectives().out('array');
  const topics = doc.topics().out('array');
  const questions = doc.questions().out('array');
  
  // Detect negation patterns
  const hasNegation = doc.has('#Negative');
  
  // Detect time references and urgency
  const hasUrgency = doc.has('(tomorrow|today|tonight|soon|urgent|asap)') || 
    /\b(tomorrow|today|tonight|asap|urgent|deadline)\b/i.test(text);
  
  // Detect modal verbs (can, should, must, need to)
  const modals = doc.match('(can|could|should|must|need to|have to)').out('array');
  
  return {
    verbs,
    adjectives,
    topics,
    questions,
    hasNegation,
    hasUrgency,
    modals,
    isQuestion: questions.length > 0,
    hasModalVerbs: modals.length > 0,
  };
};

/**
 * Enhanced sentiment with library
 */
export const getEnhancedSentiment = (text: string) => {
  const result = sentimentAnalyzer.analyze(text);
  
  return {
    score: result.score,
    comparative: result.comparative,
    positive: result.positive,
    negative: result.negative,
    tokens: result.tokens,
  };
};

/**
 * Detect if user is expressing uncertainty or confusion
 */
export const detectUncertainty = (text: string): boolean => {
  const doc = nlp(text);
  const uncertaintyPatterns = [
    'i don\'t know',
    'not sure',
    'maybe',
    'i guess',
    'i think',
    'confused',
    'unclear',
    'uncertain',
  ];
  
  return uncertaintyPatterns.some(pattern => 
    text.toLowerCase().includes(pattern)
  ) || doc.has('(maybe|perhaps|possibly|probably)');
};

/**
 * Detect if user is expressing frustration with the bot
 */
export const detectFrustration = (text: string): boolean => {
  const frustrationSignals = [
    'nevermind',
    'never mind',
    'forget it',
    'you don\'t understand',
    'you don\'t get it',
    'this isn\'t helping',
    'not helpful',
    'whatever',
  ];
  
  return frustrationSignals.some(signal => 
    text.toLowerCase().includes(signal)
  );
};

/**
 * Extract key concerns from text
 */
export const extractConcerns = (text: string): string[] => {
  const doc = nlp(text);
  const concerns: string[] = [];
  
  // Look for "worried about X", "stressed about X", "anxious about X"
  const patterns = [
    doc.match('(worried|stressed|anxious|nervous|scared) about #Noun+'),
    doc.match('(worried|stressed|anxious|nervous|scared) #Preposition #Noun+'),
  ];
  
  patterns.forEach(match => {
    if (match.found) {
      concerns.push(match.text());
    }
  });
  
  return concerns;
};

/**
 * Detect if user is asking for specific type of help
 */
export const detectHelpType = (text: string): 'practical' | 'emotional' | 'both' | 'unclear' => {
  const lower = text.toLowerCase();
  
  const practicalKeywords = [
    'what should i do',
    'how do i',
    'steps',
    'plan',
    'strategy',
    'technique',
    'fix',
    'solve',
  ];
  
  const emotionalKeywords = [
    'feel',
    'feeling',
    'emotion',
    'talk',
    'listen',
    'understand',
    'support',
  ];
  
  const hasPractical = practicalKeywords.some(k => lower.includes(k));
  const hasEmotional = emotionalKeywords.some(k => lower.includes(k));
  
  if (hasPractical && hasEmotional) return 'both';
  if (hasPractical) return 'practical';
  if (hasEmotional) return 'emotional';
  return 'unclear';
};
