import { ConversationMemory, UserProfile, ConversationTurn } from '../types';
import { analyzeSentiment } from './sentimentAnalysis';
import { extractTopic, isAskingForHelp, isExpressingGratitude } from './intentDetection';
import { 
  analyzeWithNLP, 
  detectUncertainty, 
  detectFrustration, 
  extractConcerns,
  detectHelpType
} from './nlpEnhanced';
import {
  recordTopic,
  recordEmotion,
  recordConcern,
  recordAdvice,
  hasDiscussedTopic,
  isEmotionDeteriorating,
  isUserStuck,
  getEmotionTrend,
  createActionPlan,
} from './conversationMemory';
import { generateValidation } from './smartFollowUps';

/**
 * Generate intelligent, context-aware response using all AI capabilities
 */
export const generateIntelligentResponse = (
  userInput: string,
  conversationHistory: ConversationTurn[],
  memory: ConversationMemory,
  userProfile?: UserProfile
): { response: string; updatedMemory: ConversationMemory } => {
  
  // Multi-layer analysis
  const sentiment = analyzeSentiment(userInput);
  const nlpAnalysis = analyzeWithNLP(userInput);
  const topic = extractTopic(userInput);
  const concerns = extractConcerns(userInput);
  const helpType = detectHelpType(userInput);
  const isUncertain = detectUncertainty(userInput);
  const isFrustrated = detectFrustration(userInput);
  
  let updatedMemory = { ...memory };
  
  // Record emotion progression
  updatedMemory = recordEmotion(updatedMemory, sentiment.sentiment, sentiment.intensity);
  
  // Record concerns
  concerns.forEach(concern => {
    updatedMemory = recordConcern(updatedMemory, concern);
  });
  
  // Record topic if detected
  if (topic) {
    updatedMemory = recordTopic(updatedMemory, topic);
  }
  
  // PRIORITY 1: Handle frustration with bot
  if (isFrustrated) {
    return {
      response: "I hear you, and I'm sorry I'm not hitting the mark. Let me try a different approach. Can you tell me in your own words: what would actually be helpful for you right now?",
      updatedMemory,
    };
  }
  
  // PRIORITY 2: Detect emotional deterioration
  const emotionTrend = getEmotionTrend(updatedMemory);
  if (isEmotionDeteriorating(updatedMemory)) {
    return {
      response: "I'm noticing you're sounding more distressed as we talk. That tells me this is really weighing on you. Before we go further, would it help to just take 60 seconds and do some slow breathing with me, or would you rather keep talking?",
      updatedMemory,
    };
  }
  
  // PRIORITY 3: Detect if user is stuck on same issue
  if (isUserStuck(updatedMemory) && updatedMemory.askedForAdviceCount >= 2) {
    const stuckConcern = updatedMemory.userConcerns[updatedMemory.userConcerns.length - 1];
    return {
      response: `I notice we keep coming back to ${stuckConcern}. Sometimes when we circle back like this, it means there's something underneath we haven't quite named yet. What's the part of this that feels most impossible or scary to you?`,
      updatedMemory,
    };
  }
  
  // PRIORITY 4: Handle gratitude/acknowledgment (natural closure or continuation)
  if (isExpressingGratitude(userInput)) {
    // Get the last topic they discussed
    const lastTopic = updatedMemory.topicsDiscussed[updatedMemory.topicsDiscussed.length - 1];
    
    // Natural responses that acknowledge and gently offer to continue OR close
    const naturalResponses = [
      "I'm glad! You've got this. 💙",
      "Anytime! I'm here if you need more support.",
      "Happy to help! Good luck with it.",
      lastTopic ? `You're welcome! Feel free to reach out if ${lastTopic} gets overwhelming again.` : "You're welcome! I'm here whenever you need.",
      "Glad that helped! Take care of yourself. 🌟"
    ];
    
    return {
      response: naturalResponses[Math.floor(Math.random() * naturalResponses.length)],
      updatedMemory,
    };
  }
  
  // PRIORITY 5: Handle greeting
  const isGreeting = /^(hi|hey|hello|hola|yo|sup|heyy|hii)\b/.test(userInput.toLowerCase().trim());
  if (isGreeting && conversationHistory.length === 0) {
    return {
      response: "Hey there! I'm really glad you're here. I'm CampusWell AI, and I'm here to support you with anything on your mind—stress, anxiety, academic pressure, relationships, or just life on campus. How are you doing today, honestly?",
      updatedMemory,
    };
  }
  
  // PRIORITY 5: Validate emotion FIRST if sentiment is negative
  let response = '';
  const needsValidation = 
    (sentiment.sentiment === 'negative' || sentiment.sentiment === 'very_negative') &&
    (!updatedMemory.lastValidationTurn || conversationHistory.length - updatedMemory.lastValidationTurn > 2);
  
  if (needsValidation) {
    updatedMemory.lastValidationTurn = conversationHistory.length;
    
    // Use smart validation
    response = generateValidation(userInput) + ' ';
  }
  
  // PRIORITY 6: Detect multi-scenario situations (assignments + presentation + interview)
  const hasMultipleTasks = 
    (nlpAnalysis.topics.length >= 2) ||
    (userInput.toLowerCase().includes('and') && (
      userInput.toLowerCase().includes('assignment') ||
      userInput.toLowerCase().includes('presentation') ||
      userInput.toLowerCase().includes('interview') ||
      userInput.toLowerCase().includes('exam')
    ));
  
  const hasUrgency = nlpAnalysis.hasUrgency;
  
  if (hasMultipleTasks && hasUrgency && (isAskingForHelp(userInput) || helpType === 'practical')) {
    const plan = createActionPlan(
      'Emergency multi-task plan',
      [
        'List all tasks with deadlines',
        'Rank by: Must do vs Can be basic vs Can skip',
        'Block 90 min for top priority',
        'Take 5 min break between tasks',
        'Use 4-7-8 breathing before each block'
      ]
    );
    
    updatedMemory.activeActionPlan = plan;
    updatedMemory = recordAdvice(updatedMemory, 'multi-task emergency plan');
    
    response += `You're juggling multiple high-stakes tasks with tight deadlines—that's genuinely hard. Here's a rescue plan for the next few hours:

1. Spend 10 minutes listing everything due tomorrow and ranking each as: Must submit, Can be basic, or Can improve later.
2. Do one 90-minute focus block on your #1 priority (no phone, no distractions).
3. Take a 5-minute break: walk, stretch, or do 4-7-8 breathing (inhale 4, hold 7, exhale 8).
4. Repeat for task #2 if time allows.

For your presentation: spend just 30 minutes on a simple structure (opening hook, 3 main points, strong closing). Practice it once out loud.

After you finish your first focus block, come back and let me know how it went—we can adjust from there.`;
    
    return { response, updatedMemory };
  }
  
  // PRIORITY 7: Handle "I'll fail" or catastrophic thinking
  if (userInput.toLowerCase().includes('fail') || userInput.toLowerCase().includes('failing')) {
    if (!hasDiscussedTopic(updatedMemory, 'catastrophic thinking')) {
      updatedMemory = recordTopic(updatedMemory, 'catastrophic thinking');
      
      response += `When our brain jumps to "I'll fail," that's called catastrophic thinking—it's your anxiety trying to protect you by preparing for the worst. Let's reality-check this together:

What's the actual evidence that you'll fail? And even if things don't go perfectly, what would you do next? Most students find that the worst-case scenario is rarely as bad as the anxiety makes it feel.

Also: what would "success" actually look like here? Sometimes we set the bar impossibly high.`;
      
      return { response, updatedMemory };
    }
  }
  
  // PRIORITY 8: If asking for advice repeatedly, give structured plan
  if (isAskingForHelp(userInput) || helpType === 'practical') {
    updatedMemory.askedForAdviceCount++;
    
    if (topic === 'presentation' || userInput.toLowerCase().includes('presentation')) {
      if (!hasDiscussedTopic(updatedMemory, 'presentation strategies')) {
        updatedMemory = recordTopic(updatedMemory, 'presentation strategies');
        updatedMemory = recordAdvice(updatedMemory, 'presentation prep plan');
        
        response += `Here's a concrete plan for presentation anxiety:

Tonight:
- Run through your slides once, focusing on transitions between sections (not memorizing).
- Practice your opening 30 seconds out loud 3 times (this is where nerves peak).
- Prep one "backup" sentence for if you lose your place.

Tomorrow before presenting:
- Do 2 minutes of 4-7-8 breathing in a quiet space.
- Reframe: "My body is giving me energy to perform" (not "I'm anxious").
- Focus on one friendly face in the audience.

What part of this feels most doable for you?`;
        
        return { response, updatedMemory };
      } else {
        // Already discussed presentation—go deeper
        response += `We talked about presentation strategies earlier. Let's get more specific: is it the content you're worried about, the actual speaking part, or how people will react? Knowing that helps me give you more targeted support.`;
        return { response, updatedMemory };
      }
    }
    
    if (topic === 'anxiety' || topic === 'anxious' || topic === 'stressed') {
      if (!hasDiscussedTopic(updatedMemory, 'anxiety coping')) {
        updatedMemory = recordTopic(updatedMemory, 'anxiety coping');
        updatedMemory = recordAdvice(updatedMemory, 'anxiety management techniques');
        
        response += `Let's tackle the anxiety with a three-layer approach:

Right now (next 5 minutes):
- 5-4-3-2-1 grounding: Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. This pulls you out of your head.

Today:
- Schedule 15 minutes as "worry time." When anxious thoughts come up, tell yourself "I'll think about this at 7pm" (or whenever). This contains the anxiety.

This week:
- Challenge one anxious thought per day: "What's the evidence this will happen? What's a more balanced view?"

Which layer feels most urgent for you right now?`;
        
        return { response, updatedMemory };
      }
    }
  }
  
  // PRIORITY 9: Handle uncertainty—offer structure
  if (isUncertain && !isAskingForHelp(userInput)) {
    response += `It sounds like you're not quite sure what you need right now, and that's completely okay. Sometimes it helps to break it down: 

Are you looking for (a) concrete steps to handle what's in front of you, (b) help processing how you're feeling, or (c) both?`;
    
    return { response, updatedMemory };
  }
  
  // PRIORITY 10: Short affirmations—acknowledge and move forward
  const shortAffirmation = /^(ok|okay|k|kk|alright|fine|cool|hmm|yeah|yep|yup|sure)\b/.test(
    userInput.toLowerCase().trim()
  );
  
  if (shortAffirmation) {
    if (updatedMemory.activeActionPlan) {
      response += `Got it. Are you working through that plan we made, or do you want to adjust it?`;
    } else {
      response += `Okay. I'm here when you're ready. Want to talk through what's on your mind, or would you like me to suggest a quick stress-relief exercise?`;
    }
    return { response, updatedMemory };
  }
  
  // DEFAULT: Empathetic exploration with smart follow-up
  if (!response) {
    const emotionTrendText = emotionTrend ? ` I'm noticing you're ${emotionTrend}.` : '';
    
    if (nlpAnalysis.isQuestion) {
      response = `That's a really good question.${emotionTrendText} Let me help you think through this. `;
    } else {
      response = `I hear you.${emotionTrendText} `;
    }
    
    // Smart follow-up based on what they shared
    if (concerns.length > 0) {
      response += `It sounds like ${concerns[0]} is really on your mind. What about that feels most overwhelming—the uncertainty, the workload, or something else?`;
    } else if (topic) {
      response += `${topic.charAt(0).toUpperCase() + topic.slice(1)} can be really tough. What would help you feel even a little bit more in control of this?`;
    } else {
      response += `What's the part of this that feels hardest right now?`;
    }
  }
  
  return { response, updatedMemory };
};
