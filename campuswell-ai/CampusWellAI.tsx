import React, { useState, useEffect, useRef } from 'react';
import { Send, Brain, AlertCircle, Moon, Sun, Phone } from 'lucide-react';
import QuickActions from './components/QuickActions';
import BreathingExercise from './components/BreathingExercise';
import MoodTracker from './components/MoodTracker';
import CopyButton from './components/CopyButton';
import {
  Sender,
  ConversationStage,
  ThemeMode,
  MessageAction,
  MessageOption,
  ChatMessage,
  ConversationTurn,
  AssessmentData,
  UserProfile,
  ConversationMemory,
} from './types';
import { detectCrisis, detectCrisisLevel, getCrisisResponse } from './utils/crisisDetection';
import { 
  analyzeConversationFlow, 
  generateMoodCheckIn, 
  generateCelebration, 
  generateSpiralInterruption,
  generateAvoidanceResponse,
  generateStuckResponse,
  generateSessionSummary,
  isEndingConversation
} from './utils/conversationEnhancer';
import { calculateRiskScore } from './utils/assessment';
import { generateFallbackAnalysis } from './utils/fallbackResponses';
import { analyzeWithContext, generatePersonalizedAnalysis } from './services/anthropicApi';
import { analyzeWithOllama, checkOllamaAvailability } from './services/ollamaApi';
import { analyzeSentiment } from './utils/sentimentAnalysis';
import { initializeProfile, updateProfileFromConversation, getPersonalizedGreeting, inferCommunicationStyle } from './utils/userProfile';
import { initializeMemory } from './utils/conversationMemory';
import { generateIntelligentResponse } from './utils/intelligentResponse';
import { logger } from './utils/logger';
import { userMessageRateLimiter } from './utils/rateLimiter';

const CampusWellAI: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [conversationStage, setConversationStage] = useState<ConversationStage>('initial');
  const [assessmentData, setAssessmentData] = useState<AssessmentData>({});
  const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(initializeProfile());
  const [conversationMemory, setConversationMemory] = useState<ConversationMemory>(initializeMemory());
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [crisisDetected, setCrisisDetected] = useState<boolean>(false);
  const [ollamaAvailable, setOllamaAvailable] = useState<boolean>(false);
  const [conversationStartTime] = useState<Date>(new Date());
  const [lastCheckInTime, setLastCheckInTime] = useState<Date | null>(null);
  const [initialSentiment, setInitialSentiment] = useState<string>('neutral');
  const [showBreathingExercise, setShowBreathingExercise] = useState<boolean>(false);
  const [showMoodTracker, setShowMoodTracker] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasInitialized = useRef<boolean>(false);

  const scrollToBottom = (): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      
      // Always start fresh - clear any stored data
      setUserProfile(initializeProfile());
      setConversationMemory(initializeMemory());
      setConversationHistory([]);
      setAssessmentData({});
      
      const greeting = getPersonalizedGreeting(initializeProfile());
      void streamBotMessage(greeting);
      
      // Check if Ollama is available
      checkOllamaAvailability().then(available => {
        setOllamaAvailable(available);
        if (available) {
          logger.info('Ollama Empathetic-AI model detected and ready');
        } else {
          logger.debug('Ollama not available, using fallback AI');
        }
      });
    }
  }, []);
  
  // Update communication style based on conversation
  useEffect(() => {
    if (conversationHistory.length >= 3) {
      const inferredStyle = inferCommunicationStyle(conversationHistory);
      setUserProfile(prev => ({ ...prev, communicationStyle: inferredStyle }));
    }
  }, [conversationHistory]);

  const addMessage = (text: string, sender: Sender, options: MessageOption[] | null = null): void => {
    setMessages(prev => [...prev, { text, sender, options, timestamp: new Date() }]);
  };

  // Stream a bot message into the chat so it feels generated
  // rather than appearing all at once.
  const streamBotMessage = (fullText: string, options: MessageOption[] | null = null): Promise<void> => {
    return new Promise(resolve => {
      // Slightly slower streaming so it feels more natural
      const typingSpeedMs = 45;
      const chunkSize = 2; // characters per tick
      let index = 0;

      // Start with an empty bot message
      setMessages(prev => [...prev, { text: '', sender: 'bot', options: null, timestamp: new Date() }]);

      const intervalId = window.setInterval(() => {
        index += chunkSize;
        const nextText = fullText.slice(0, index);

        setMessages(prev => {
          if (prev.length === 0) return prev;
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          const last = updated[lastIndex];
          // Only update if last message is a bot message
          if (last.sender === 'bot') {
            updated[lastIndex] = {
              ...last,
              text: nextText,
              // Attach options only once the full text is streamed
              options: index >= fullText.length ? options : last.options ?? null,
            };
          }
          return updated;
        });

        if (index >= fullText.length) {
          window.clearInterval(intervalId);
          resolve();
        }
      }, typingSpeedMs);
    });
  };


  const showCrisisSupport = (): void => {
    setCrisisDetected(true);
    const crisisMessage = `🚨 I'm really concerned about you right now. Your safety is the most important thing.

Please reach out to someone who can help immediately:

🆘 IMMEDIATE CRISIS SUPPORT:
• National Suicide Prevention Lifeline: Call or text 988 (available 24/7)
• Crisis Text Line: Text HOME to 741741 (available 24/7)
• Emergency Services: Call 911 if you're in immediate danger

📞 ADDITIONAL RESOURCES:
• SAMHSA National Helpline: 1-800-662-4357 (24/7, free and confidential)
• International Crisis Resources: https://www.iasp.info/resources/Crisis_Centres/
• Campus Counseling Center: Available during business hours
• Campus Security/Emergency: 911

If you're in immediate danger, please call 911 or go to your nearest emergency room right now.

I care about you and want you to get the support you need. These feelings can change, and there are people who want to help you. Would you like me to help you find additional resources, or would you prefer to talk about what's making you feel this way?`;

    void streamBotMessage(crisisMessage);
  };

  const handleAnalyzeWithContext = async (userInput: string): Promise<string> => {
    // Build emotion context from memory for richer AI understanding
    const emotionContext = conversationMemory.emotionProgression.length > 0
      ? `Recent emotion trend: ${conversationMemory.emotionProgression.map(e => e.sentiment).join(' → ')}`
      : undefined;
    
    // Try Ollama first (mental health specialized model)
    if (ollamaAvailable) {
      const ollamaResponse = await analyzeWithOllama(
        userInput, 
        conversationHistory, 
        assessmentData, 
        userProfile,
        emotionContext
      );
      if (ollamaResponse) {
        return ollamaResponse;
      }
    }
    
    // Fall back to Anthropic
    const anthropicResponse = await analyzeWithContext(
      userInput, 
      conversationHistory, 
      assessmentData, 
      userProfile
    );
    if (anthropicResponse) {
      return anthropicResponse;
    }
    
    // Use intelligent local fallback with conversation memory
    const { response, updatedMemory } = generateIntelligentResponse(
      userInput,
      conversationHistory,
      conversationMemory,
      userProfile
    );
    
    setConversationMemory(updatedMemory);
    return response;
  };


  const handleSend = async (): Promise<void> => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    
    // Check rate limit for user messages
    if (!userMessageRateLimiter.tryCall()) {
      const timeUntilNext = Math.ceil(userMessageRateLimiter.getTimeUntilNextCall() / 1000);
      await streamBotMessage(
        `I appreciate your engagement! To ensure quality responses, please wait ${timeUntilNext} seconds before sending another message. This helps me provide thoughtful, personalized support.`
      );
      return;
    }
    
    // CRITICAL: Check for crisis with escalation levels
    const crisisResult = detectCrisisLevel(userMessage);
    if (crisisResult.level !== 'none') {
      addMessage(userMessage, 'user');
      setInput('');
      setIsTyping(true);
      
      // Show appropriate crisis response based on level
      setTimeout(async () => {
        const crisisResponse = getCrisisResponse(crisisResult.level);
        await streamBotMessage(crisisResponse);
        if (crisisResult.level === 'immediate' || crisisResult.level === 'elevated') {
          setCrisisDetected(true);
        }
        setIsTyping(false);
      }, 500);
      return;
    }

    addMessage(userMessage, 'user');
    
    // Add to conversation history
    setConversationHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    
    setInput('');
    setIsTyping(true);

    // Analyze sentiment and update profile
    const sentimentResult = analyzeSentiment(userMessage);
    
    // Store initial sentiment for progress tracking
    if (conversationHistory.length === 0) {
      setInitialSentiment(sentimentResult.sentiment);
    }
    
    setUserProfile(prev => updateProfileFromConversation(prev, conversationHistory, sentimentResult, userMessage));
    
    // Analyze conversation flow for patterns
    const conversationInsight = analyzeConversationFlow(conversationHistory, conversationStartTime);
    
    // Handle special conversation patterns first
    if (conversationInsight.shouldCelebrate && conversationInsight.detectedPattern === 'progress') {
      setTimeout(async () => {
        const celebration = generateCelebration(userMessage);
        await streamBotMessage(celebration);
        setConversationHistory(prev => [...prev, { role: 'assistant', content: celebration }]);
        setIsTyping(false);
      }, 800);
      return;
    }

    if (conversationInsight.shouldInterrupt && conversationInsight.detectedPattern === 'spiraling') {
      setTimeout(async () => {
        const interruption = generateSpiralInterruption();
        await streamBotMessage(interruption, [
          { text: "Yes, let's pause and ground", action: 'freeChat' },
          { text: "No, I need to keep talking", action: 'freeChat' }
        ]);
        setIsTyping(false);
      }, 600);
      return;
    }

    if (conversationInsight.shouldSummarize && conversationInsight.detectedPattern === 'closure') {
      setTimeout(async () => {
        const summary = generateSessionSummary(conversationHistory, assessmentData);
        await streamBotMessage(summary);
        setIsTyping(false);
      }, 800);
      return;
    }

    // Check for mood check-in timing
    if (conversationInsight.shouldCheckIn && !lastCheckInTime) {
      setLastCheckInTime(new Date());
      setTimeout(async () => {
        const checkIn = generateMoodCheckIn();
        await streamBotMessage(checkIn, [
          { text: "Much better - I feel calmer", action: 'freeChat' },
          { text: "A bit better - Making progress", action: 'freeChat' },
          { text: "About the same", action: 'freeChat' },
          { text: "Worse - Still struggling", action: 'freeChat' }
        ]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    // Handle avoidance pattern
    if (conversationInsight.detectedPattern === 'avoidance' && conversationStage === 'freeChat') {
      setTimeout(async () => {
        const avoidanceResponse = generateAvoidanceResponse();
        await streamBotMessage(avoidanceResponse);
        setIsTyping(false);
      }, 900);
      return;
    }
    
    // Determine if we should use AI model or fast local response
    const shouldUseAI = conversationStage === 'initial' || 
                        conversationStage === 'freeChat' || 
                        conversationStage === 'postAssessment';
    
    // For AI responses, add natural thinking delay
    // For local responses (assessments), respond faster
    const thinkingDelay = shouldUseAI ? (1300 + Math.random() * 900) : 300;

    setTimeout(async () => {
      if (conversationStage === 'initial') {
        // Use AI model for initial greeting response
        const response = await handleAnalyzeWithContext(userMessage);
        await streamBotMessage(response);
        setConversationHistory(prev => [...prev, { role: 'assistant', content: response }]);
        
        // Fast local response for assessment prompt
        setTimeout(() => {
          addMessage("To provide you with the most personalized support, I'd like to learn a bit about you. This will help me understand your situation better and tailor my guidance. Shall we begin with a quick assessment?", 'bot', [
            { text: "Yes, let's start", action: 'startAssessment' },
            { text: "I'd rather just chat", action: 'freeChat' }
          ]);
        }, 1500);
        
        setConversationStage('awaitingAssessment');
      } else if (conversationStage === 'freeChat' || conversationStage === 'postAssessment') {
        // Use AI model for actual mental health conversations
        const response = await handleAnalyzeWithContext(userMessage);
        await streamBotMessage(response);
        setConversationHistory(prev => [...prev, { role: 'assistant', content: response }]);
      } else if (conversationStage === 'inAssessment' || conversationStage === 'inScreening') {
        // Fast local response for assessment questions
        handleAssessmentResponse(userMessage);
      }
      
      setIsTyping(false);
    }, thinkingDelay);
  };

  const clearLastMessageOptions = (): void => {
    setMessages(prev => {
      const updated = [...prev];
      if (updated.length > 0) {
        const lastIndex = updated.length - 1;
        updated[lastIndex] = { ...updated[lastIndex], options: null };
      }
      return updated;
    });
  };

  const handleOptionClick = (action: MessageAction): void => {
    // Clear the options from the message after clicking
    clearLastMessageOptions();
    
    if (action === 'startAssessment') {
      setConversationStage('inAssessment');
      startAssessment();
    } else if (action === 'freeChat') {
      setConversationStage('freeChat');
      void streamBotMessage("Of course! I'm here to listen and support you. What's on your mind right now?");
    } else if (action === 'viewResources') {
      showResources();
    } else if (action === 'continueChat') {
      setConversationStage('postAssessment');
      void streamBotMessage("I'm here whenever you need support. Feel free to share what's on your mind, or ask me about specific coping techniques.");
    } else if (action === 'startScreening') {
      setConversationStage('inScreening');
      // Start with the first GAD-7 question
      const first = assessmentQuestions['gad1'];
      setAssessmentData(prev => ({ 
        ...prev, 
        currentQuestion: 'gad1'
      }));
      void streamBotMessage(
        "Great! I'll ask about 16 more questions to get a clearer picture of your anxiety and mood patterns. There's no right or wrong answers - just be honest about how you've been feeling.\n\n" + first.question,
        first.options
      );
    } else if (action === 'skipScreening') {
      // Complete assessment with whatever core data we already have
      completeAssessment(assessmentData);
    }
  };

  const startAssessment = (): void => {
    void streamBotMessage(
      "Great! I'll ask you about 8-10 quick questions to understand your situation better. This should only take a few minutes.\n\nFirst, where are you in your academic journey?",
      [
        { text: "First Year (Freshman)", value: 1, display: "First Year" },
        { text: "Second Year (Sophomore)", value: 2, display: "Second Year" },
        { text: "Third Year (Junior)", value: 3, display: "Third Year" },
        { text: "Fourth Year (Senior)", value: 4, display: "Fourth Year" },
        { text: "Graduate Student", value: 5, display: "Graduate Student" }
      ]
    );
    setAssessmentData({ currentQuestion: 'academicYear' });
  };

  const assessmentQuestions: Record<
    string,
    {
      next: string;
      question: string;
      options: MessageOption[];
    }
  > = {
    academicYear: {
      next: 'age',
      question: 'And your age range?',
      options: [
        { text: "18-20 years", value: "18-20", display: "18-20" },
        { text: "21-23 years", value: "21-23", display: "21-23" },
        { text: "24-26 years", value: "24-26", display: "24-26" },
        { text: "27+ years", value: "27+", display: "27+" }
      ]
    },
    age: {
      next: 'gender',
      question: 'How do you identify? (This helps me personalize my support)',
      options: [
        { text: "Male", value: "male", display: "Male" },
        { text: "Female", value: "female", display: "Female" },
        { text: "Non-binary", value: "non-binary", display: "Non-binary" },
        { text: "Prefer not to say", value: "other", display: "Prefer not to say" }
      ]
    },
    gender: {
      next: 'stressLevel',
      question: 'Now let\'s talk about how you\'re feeling. On a scale of 1-5, how stressed have you been lately?',
      options: [
        { text: "1 - Pretty relaxed, managing well", value: 1, display: "1 - Minimal" },
        { text: "2 - A bit stressed, but okay", value: 2, display: "2 - Low" },
        { text: "3 - Moderately stressed, some tough days", value: 3, display: "3 - Moderate" },
        { text: "4 - Very stressed, struggling to cope", value: 4, display: "4 - High" },
        { text: "5 - Completely overwhelmed", value: 5, display: "5 - Overwhelming" }
      ]
    },
    stressLevel: {
      next: 'anxietyLevel',
      question: 'How about anxiety or worry? How often does that show up for you?',
      options: [
        { text: "Rarely - I feel pretty calm most days", value: 1, display: "Rarely" },
        { text: "Occasionally - A few times a month", value: 2, display: "Occasionally" },
        { text: "Sometimes - A few times a week", value: 3, display: "Sometimes" },
        { text: "Often - Most days", value: 4, display: "Often" },
        { text: "Very frequently - Almost every day", value: 5, display: "Very Frequently" }
      ]
    },
    anxietyLevel: {
      next: 'sleepQuality',
      question: 'How\'s your sleep been? (Sleep affects everything - mood, stress, focus)',
      options: [
        { text: "Excellent - I sleep great", value: 5, display: "Excellent" },
        { text: "Good - Usually sleep well", value: 4, display: "Good" },
        { text: "Fair - Some restless nights", value: 3, display: "Fair" },
        { text: "Poor - Often struggle to sleep", value: 2, display: "Poor" },
        { text: "Very poor - Sleep is a real problem", value: 1, display: "Very Poor" }
      ]
    },
    sleepQuality: {
      next: 'academicPressure',
      question: 'Thinking about your classes and workload - how much pressure are you under right now?',
      options: [
        { text: "Minimal - I'm managing well", value: 1, display: "None" },
        { text: "A little - Nothing I can't handle", value: 2, display: "Slight" },
        { text: "Moderate - It's a lot, but I'm coping", value: 3, display: "Moderate" },
        { text: "High - I'm really feeling the weight", value: 4, display: "High" },
        { text: "Extreme - It feels crushing", value: 5, display: "Extreme" }
      ]
    },
    academicPressure: {
      next: 'socialSupport',
      question: 'Thinking about your classes and workload - how much pressure are you under right now?',
      options: [
        { text: "Minimal - I'm managing well", value: 1, display: "None" },
        { text: "A little - Nothing I can't handle", value: 2, display: "Slight" },
        { text: "Moderate - It's a lot, but I'm coping", value: 3, display: "Moderate" },
        { text: "High - I'm really feeling the weight", value: 4, display: "High" },
        { text: "Extreme - It feels crushing", value: 5, display: "Extreme" }
      ]
    },
    socialSupport: {
      next: 'resourcesAccess',
      question: 'How about your support system? Do you feel like you have people you can lean on when things get tough?',
      options: [
        { text: "Yes - I have great support", value: 5, display: "Very Satisfied" },
        { text: "Mostly - I have some people", value: 4, display: "Satisfied" },
        { text: "It's okay - Could be stronger", value: 3, display: "Neutral" },
        { text: "Not really - I feel pretty alone", value: 2, display: "Dissatisfied" },
        { text: "No - I feel very isolated", value: 1, display: "Very Dissatisfied" }
      ]
    },
    resourcesAccess: {
      next: 'complete',
      question: 'Last question for now: If you needed mental health support today, would you know where to find it?',
      options: [
        { text: "Yes - I know where to get help", value: "yes", display: "Yes" },
        { text: "Somewhat - I'd have to look around", value: "somewhat", display: "Somewhat" },
        { text: "No - I wouldn't know where to start", value: "no", display: "No" },
        { text: "Not sure what's available", value: "unsure", display: "Not sure" }
      ]
    },
    // GAD-7 style anxiety screening (0–3 scale)
    gad1: {
      next: 'gad2',
      question: 'Thinking about the last 2 weeks, how often have you felt nervous, anxious, or on edge?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    gad2: {
      next: 'gad3',
      question: 'How often have you found it hard to stop worrying or control your worries?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    gad3: {
      next: 'gad4',
      question: 'How often have you been worrying too much about different things?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    gad4: {
      next: 'gad5',
      question: 'How often have you had trouble relaxing or winding down?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    gad5: {
      next: 'gad6',
      question: 'How often have you been so restless that it\'s hard to sit still?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    gad6: {
      next: 'gad7',
      question: 'How often have you become easily annoyed or irritable?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    gad7: {
      next: 'phq1',
      question: 'How often have you felt afraid, as if something awful might happen?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    // PHQ-9 style depression screening (0–3 scale)
    phq1: {
      next: 'phq2',
      question: 'Now let\'s shift to mood. Over the last 2 weeks, how often have you had little interest or pleasure in doing things you usually enjoy?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq2: {
      next: 'phq3',
      question: 'How often have you been feeling down, depressed, or hopeless?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq3: {
      next: 'phq4',
      question: 'How often have you had trouble with sleep - either falling asleep, staying asleep, or sleeping too much?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq4: {
      next: 'phq5',
      question: 'How often have you been feeling tired or had little energy, even after resting?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq5: {
      next: 'phq6',
      question: 'How often have you had changes in appetite - either eating much less or much more than usual?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq6: {
      next: 'phq7',
      question: 'How often have you been feeling bad about yourself, or that you\'re a failure, or that you\'ve let yourself or others down?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq7: {
      next: 'phq8',
      question: 'How often have you had trouble concentrating on things like reading, studying, or watching TV?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq8: {
      next: 'phq9',
      question: 'How often have you been moving or speaking noticeably slower than usual, or the opposite - being fidgety or restless?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    },
    phq9: {
      next: 'complete',
      question: 'This last question is important: How often have you had thoughts that you would be better off dead, or thoughts of hurting yourself?',
      options: [
        { text: "Not at all", value: 0, display: "Not at all" },
        { text: "Several days", value: 1, display: "Several days" },
        { text: "More than half the days", value: 2, display: "More than half the days" },
        { text: "Nearly every day", value: 3, display: "Nearly every day" }
      ]
    }
  };

  const handleAssessmentResponse = (response: string | number): void => {
    const currentQ = assessmentData.currentQuestion;
    if (!currentQ) return;
    const nextQ = assessmentQuestions[currentQ].next;

    const newData = { 
      ...assessmentData, 
      [currentQ]: response
    };
    setAssessmentData(newData);

    // After the core student life questions (resourcesAccess is the last one), offer optional evidence-based screening
    if (currentQ === 'resourcesAccess') {
      void streamBotMessage(
        "Thank you for sharing all of that. You're doing great! 🌟\n\nMany campus wellness centers also use brief research-based screens (like the GAD-7 for anxiety and PHQ-9 for mood) to get a clearer picture of how you've been feeling lately.\n\nWould you like to answer a few more questions for a deeper assessment, or skip to your personalized summary?",
        [
          { text: "Yes, let's do the deeper screening", action: 'startScreening' },
          { text: "No thanks, just show my summary", action: 'skipScreening' }
        ]
      );
      return;
    }

    if (nextQ === 'complete') {
      completeAssessment(newData);
    } else {
      const nextQuestion = assessmentQuestions[nextQ];
      void streamBotMessage(nextQuestion.question, nextQuestion.options);
      setAssessmentData({ ...newData, currentQuestion: nextQ });
    }
  };

  const handleAssessmentOption = (option: MessageOption): void => {
    // Clear the options from the message after clicking
    clearLastMessageOptions();
    
    const displayText = option.display || option.text;
    addMessage(displayText, 'user');
    if (option.value !== undefined) {
      handleAssessmentResponse(option.value);
    }
  };

  const completeAssessment = async (data: AssessmentData): Promise<void> => {
    setIsTyping(true);
    
    setTimeout(async () => {
      await streamBotMessage("Thank you for sharing that information with me. I'm analyzing your responses to provide personalized insights...");
      
      setTimeout(async () => {
        const analysis = await handleGeneratePersonalizedAnalysis(data);
        await streamBotMessage(analysis);
        
        setTimeout(() => {
          void streamBotMessage(
            "Based on your assessment, I've prepared some resources and evidence-based coping strategies tailored to your needs. Would you like to explore them, or would you prefer to chat more about how you're feeling?",
            [
              { text: "Show me resources", action: 'viewResources' },
              { text: "Let's talk more", action: 'continueChat' }
            ]
          );
          setConversationStage('postAssessment');
        }, 2000);
        
        setIsTyping(false);
      }, 2000);
    }, 1000);
  };

  const handleGeneratePersonalizedAnalysis = async (data: AssessmentData): Promise<string> => {
    const riskScore = calculateRiskScore(data);
    const response = await generatePersonalizedAnalysis(data, riskScore);
    if (response) {
      return response;
    }
    return generateFallbackAnalysis(data);
  };

  const handleQuickAction = (action: 'crisis' | 'breathing' | 'grounding'): void => {
    if (action === 'crisis') {
      showCrisisSupport();
    } else if (action === 'breathing') {
      setShowBreathingExercise(true);
    } else if (action === 'grounding') {
      void streamBotMessage(
        "Let's try the 5-4-3-2-1 grounding technique together. This pulls you out of your head and into the present moment.\n\n" +
        "Look around right now and identify:\n" +
        "• 5 things you can SEE (colors, objects, details)\n" +
        "• 4 things you can TOUCH (texture of your clothes, chair, phone)\n" +
        "• 3 things you can HEAR (distant sounds, nearby sounds)\n" +
        "• 2 things you can SMELL (even subtle ones)\n" +
        "• 1 thing you can TASTE (even just your mouth)\n\n" +
        "Take your time with each one. Focus on the details. When you're done, let me know how you're feeling."
      );
    }
  };

  const handleBreathingComplete = (): void => {
    setShowBreathingExercise(false);
    void streamBotMessage(
      "How are you feeling after that breathing exercise? Did it help calm your nervous system a bit?"
    );
  };

  const showResources = (): void => {
    const riskScore = calculateRiskScore(assessmentData);
    
    void streamBotMessage("Here are evidence-based resources and strategies tailored specifically to your needs:");
    
    setTimeout(() => {
      let resources = "📚 Your Personalized Mental Health Toolkit\n\n";
      
      // Graduate-specific resources
      if (assessmentData.academicYear === 5) {
        resources += "🎓 For Graduate Students:\n";
        resources += "• Imposter Syndrome Workshop: Recognize and reframe self-doubt patterns\n";
        resources += "• Research Anxiety Management: Break large projects into manageable tasks\n";
        resources += "• Work-Life Balance Planning: Set boundaries between research and personal time\n";
        resources += "• Career Transition Coaching: Navigate post-graduation uncertainty\n\n";
      }
      
      if (assessmentData.stressLevel >= 4) {
        resources += "😰 For Stress Management:\n";
        resources += "• Progressive Muscle Relaxation (15 min daily before bed)\n";
        resources += "• Pomodoro Technique: 25 min focused work + 5 min breaks\n";
        resources += "• 4-7-8 Breathing: Inhale 4s, hold 7s, exhale 8s (repeat 4x)\n";
        resources += "• Time-blocking: Schedule specific tasks to reduce overwhelm\n\n";
      }

      if (assessmentData.anxietyLevel >= 4) {
        resources += "💭 For Anxiety:\n";
        resources += "• 5-4-3-2-1 Grounding: Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste\n";
        resources += "• Thought Records: Challenge anxious thoughts with evidence\n";
        resources += "• Mindfulness Apps: Headspace, Calm, Insight Timer (free options)\n";
        resources += "• Worry Time: Schedule 15 min/day to process worries, then move on\n\n";
      }

      if (assessmentData.sleepQuality <= 3) {
        resources += "😴 For Better Sleep:\n";
        resources += "• Sleep Schedule: Same bedtime/wake time daily (even weekends)\n";
        resources += "• Screen Curfew: No phones 1 hour before bed\n";
        resources += "• Sleep Hygiene: Cool room (65-68°F), dark, quiet\n";
        resources += "• Bedtime Routine: Reading, stretching, journaling to wind down\n\n";
      }

      if (assessmentData.socialSupport <= 2) {
        resources += "🤝 For Building Support:\n";
        resources += "• Join Student Groups: Find communities aligned with your interests\n";
        resources += "• Peer Support Circles: Connect with others facing similar challenges\n";
        resources += "• Regular Check-ins: Schedule weekly calls with friends/family\n";
        resources += "• Online Communities: Reddit mental health support, Discord groups\n\n";
      }

      if (riskScore >= 6) {
        resources += "🆘 Important Crisis Resources:\n";
        resources += "• 988 Suicide & Crisis Lifeline: Call or text 988 (24/7)\n";
        resources += "• Crisis Text Line: Text HOME to 741741\n";
        resources += "• Campus Counseling Center: Free or low-cost therapy\n";
        resources += "• Emergency Services: 911 for immediate danger\n\n";
      }

      resources += "🏫 Campus Resources:\n";
      resources += "• Student Wellness Center: Physical and mental health services\n";
      resources += "• Academic Counseling: Help with course planning and stress\n";
      resources += "• Recreation Center: Exercise programs and stress relief\n";
      resources += "• Financial Aid Office: If money stress is a factor\n";
      resources += "• Career Services: For post-graduation planning anxiety\n\n";

      resources += "📱 Recommended Apps:\n";
      resources += "• Sanvello: CBT-based anxiety and depression support\n";
      resources += "• Youper: AI-powered mood tracking and CBT exercises\n";
      resources += "• Finch: Self-care companion with gentle reminders\n\n";

      resources += "Would you like me to explain any of these techniques in more detail, or discuss how to get started with specific resources?";

      void streamBotMessage(resources);
      
      setTimeout(() => {
        setConversationStage('postAssessment');
      }, 1000);
    }, 1000);
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'} transition-colors duration-300`}>
      {/* Header */}
      <header className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white'} shadow-lg border-b transition-colors duration-300`}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`${theme === 'dark' ? 'bg-indigo-600' : 'bg-gradient-to-r from-indigo-600 to-purple-600'} p-3 rounded-xl shadow-lg`}>
              <Brain className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent'}`}>
                CampusWell AI
              </h1>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Intelligent Mental Health Support</p>
            </div>
          </div>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-indigo-600'} hover:scale-110 transition-all`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Crisis Banner */}
      {crisisDetected && (
        <div className="bg-red-600 text-white px-4 py-3 text-center font-medium flex items-center justify-center gap-2">
          <Phone className="w-5 h-5" />
          <span>Crisis Support Available 24/7: Call/Text 988 | Text HOME to 741741</span>
        </div>
      )}

      {/* Main Chat Area */}
      <main className="max-w-4xl mx-auto px-4 py-6 h-[calc(100vh-180px)] flex flex-col">
        <div className={`flex-1 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-colors duration-300`}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                <div className={`group max-w-[85%] ${
                  msg.sender === 'user' 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl rounded-tr-sm' 
                    : `${theme === 'dark' ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-800'} rounded-2xl rounded-tl-sm`
                } px-5 py-3 shadow-md relative`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  
                  {/* Copy button for bot messages */}
                  {msg.sender === 'bot' && msg.text.length > 50 && (
                    <div className="absolute top-2 right-2">
                      <CopyButton text={msg.text} theme={theme} />
                    </div>
                  )}
                  
                  {msg.options && (
                    <div className="mt-3 space-y-2">
                      {msg.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => opt.action ? handleOptionClick(opt.action) : handleAssessmentOption(opt)}
                          className={`block w-full text-left px-4 py-2.5 rounded-xl ${
                            theme === 'dark' 
                              ? 'bg-gray-600 hover:bg-gray-500 text-white' 
                              : 'bg-white hover:bg-indigo-50 text-gray-700 border border-gray-200'
                          } transition-all hover:scale-[1.02] hover:shadow-md font-medium`}
                        >
                          {opt.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className={`${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} rounded-2xl rounded-tl-sm px-5 py-4 transition-colors duration-300`}>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className={`${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} border-t p-4 transition-colors duration-300`}>
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your message..."
                className={`flex-1 ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                } border rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 flex items-center gap-2 font-medium"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className={`mt-4 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-sm transition-colors duration-300`}>
          <p className="flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Confidential AI Support • Crisis: 988 or Text HOME to 741741
          </p>
        </div>
      </main>

      {/* Quick Actions */}
      <QuickActions onAction={handleQuickAction} />

      {/* Breathing Exercise Modal */}
      {showBreathingExercise && (
        <BreathingExercise onClose={handleBreathingComplete} theme={theme} />
      )}
    </div>
  );
};

export default CampusWellAI;