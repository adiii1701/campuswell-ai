import { AssessmentData, UserProfile } from '../types';
import { calculateRiskScore, getRiskVisualization, calculateGad7Score, calculatePhq9Score } from './assessment';
import { isAskingForHelp, extractTopic, normalizeSpelling } from './intentDetection';
import { analyzeSentiment } from './sentimentAnalysis';

/**
 * Get practical advice based on topic
 */
const getPracticalAdvice = (topic: string | null, userInput: string): string => {
  const normalized = normalizeSpelling(userInput.toLowerCase());
  
  if (topic === 'presentation' || normalized.includes('presentation')) {
    return `Here are some practical strategies for managing presentation stress:

1. Prepare thoroughly but don't over-prepare: Practice your key points 2-3 times, but avoid memorizing word-for-word. This reduces anxiety while keeping you flexible.

2. Use the 4-7-8 breathing technique: Before you start, breathe in for 4 counts, hold for 7, exhale for 8. Repeat 4 times. This calms your nervous system.

3. Reframe nervousness as excitement: Your body's response (racing heart, butterflies) is the same for both. Tell yourself "I'm excited to share this" instead of "I'm nervous."

4. Focus on your message, not perfection: Your audience wants to learn from you, not judge you. Connect with them by sharing your passion for the topic.

5. Practice in front of a mirror or record yourself: This builds confidence and helps you notice distracting habits.

Remember, most people are too focused on their own concerns to notice small mistakes. You've got this!`;
  }
  
  if (topic === 'stress' || topic === 'stressed' || normalized.includes('stress')) {
    return `Here are evidence-based strategies to manage stress as a student:

1. Break tasks into smaller pieces: When you feel overwhelmed, list everything you need to do, then tackle one small thing at a time. Completing small tasks builds momentum.

2. Practice the 5-4-3-2-1 grounding technique: Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste. This brings you back to the present moment.

3. Use the Pomodoro Technique: Work for 25 minutes, then take a 5-minute break. This prevents burnout and maintains focus.

4. Physical activity: Even 10 minutes of walking, stretching, or dancing can reduce stress hormones. Your idea of trekking is excellent - nature and movement are powerful stress relievers.

5. Progressive muscle relaxation: Tense each muscle group for 5 seconds, then release. Start from your toes and work up to your head.

6. Talk to someone: You mentioned your mom knows - that's great! Social support is one of the most effective stress buffers.

Which of these feels most doable for you right now?`;
  }
  
  if (topic === 'anxiety' || topic === 'anxious' || normalized.includes('anxiety') || normalized.includes('worried')) {
    return `Here are practical ways to manage anxiety, especially around studies and campus life:

1. Challenge anxious thoughts: Ask yourself "What's the evidence this will happen?" and "What's a more balanced way to see this?"

2. Schedule worry time: Set aside 15 minutes each day to process worries. When anxious thoughts come up outside that time, tell yourself "I'll think about this during my worry time."

3. Deep breathing: The 4-7-8 technique (inhale 4, hold 7, exhale 8) activates your body's relaxation response.

4. Stay present: Anxiety lives in the future. Ground yourself in the present with the 5-4-3-2-1 technique or by focusing on your breath.

5. Limit caffeine and get enough sleep: Both can amplify anxiety. Aim for 7-9 hours of sleep.

6. Move your body: Physical activity burns off excess adrenaline. Even a short walk helps.

Would you like me to walk you through any of these techniques in more detail?`;
  }
  
  // Generic helpful response
  return `Here are some practical strategies that can help you as a student:

1. Break it down: Whatever you're facing, break it into smaller, manageable steps. Focus on just the next small action.

2. Breathe: When you feel overwhelmed, take 3 deep breaths. Inhale for 4 counts, hold for 4, exhale for 4. This calms your nervous system.

3. Move your body: Physical activity - whether it's trekking, walking, dancing, or stretching - releases endorphins and reduces stress. Your idea of trekking is great!

4. Talk it out: You mentioned your mom knows - that's valuable support. Sometimes just expressing what you're feeling helps.

5. Practice self-compassion: Be as kind to yourself as you would be to a friend in the same situation.

6. Focus on what you can control: Identify what's in your power to change, and let go of what isn't.

What feels most helpful for your situation right now?`;
}

/**
 * Generate intelligent fallback response when API is unavailable
 */
export const generateIntelligentFallback = (
  userInput: string,
  conversationLength: number,
  userProfile?: UserProfile
): string => {
  const normalizedInput = normalizeSpelling(userInput);
  const wordCount = userInput.trim().split(/\s+/).length;
  const topic = extractTopic(userInput);
  
  // Sentiment analysis
  const sentimentResult = analyzeSentiment(userInput);
  const asksForAdviceText =
    normalizedInput.includes('advice') ||
    normalizedInput.includes('advise') ||
    normalizedInput.includes('what can i do') ||
    normalizedInput.includes('anything i can do') ||
    normalizedInput.includes('any thing i can do') ||
    normalizedInput.includes('how do i fix') ||
    normalizedInput.includes('help');
  const wantsAdvice = isAskingForHelp(userInput) || asksForAdviceText || topic !== null;

  // If this is essentially just a greeting or very short opener, respond like a greeting
  const isGreeting =
    wordCount <= 3 &&
    /^(hi|hey|hello|hola|yo|sup|heyy|hii|hi there|hey there)\b/.test(normalizedInput.trim());

  if (isGreeting) {
    return "Hi, it's really good to meet you. I'm here to support you with anything related to your wellbeing, stress, studies, or life on campus. How are you feeling today, really?";
  }

  const shortAffirmation =
    /^(ok|okay|k|kk|alright|fine|cool|hmm|hmmm|yeah|yep|yup|sure)\b/.test(normalizedInput.trim());
  if (shortAffirmation && conversationLength >= 2) {
    return "Makes sense. We can keep this simple: do you want quick actionable steps right now, or do you want me to help you unpack what's stressing you most first?";
  }

  const hasInterview = normalizedInput.includes('interview');
  const hasPresentation = normalizedInput.includes('presentation');
  const hasAssignments =
    normalizedInput.includes('assignment') ||
    normalizedInput.includes('assignments') ||
    normalizedInput.includes('submission') ||
    normalizedInput.includes('deadline') ||
    normalizedInput.includes('homework');
  const hasUrgency = normalizedInput.includes('tomorrow') || normalizedInput.includes('today') || normalizedInput.includes('tonight');

  if (hasPresentation && hasAssignments) {
    return `You're juggling multiple high-pressure tasks at once, which is why this feels intense. Let's use a 3-step rescue plan for today:

1. Triage for the next 10 minutes: list all submissions and the presentation; mark each as Must submit, Can be basic, or Can improve later.
2. Focus block strategy: do 2 x 45-minute blocks on assignments first, then 1 x 30-minute presentation run-through (opening, 3 key points, closing).
3. Anxiety reset between blocks: 90 seconds of slow breathing (inhale 4, exhale 6) and drink water before starting the next task.

If your interview or presentation is tomorrow, I can build you a step-by-step evening plan and a 5-minute pre-talk script right now.`;
  }

  if (hasInterview && hasUrgency) {
    return `Interview anxiety before a big day is very normal, and it usually improves with structure. Try this quick plan:

1. Prepare 3 stories using Situation -> Action -> Result (one for teamwork, one for challenge, one for achievement).
2. Practice your 60-second introduction out loud 3 times (not in your head).
3. Use a pre-interview reset: inhale 4, hold 2, exhale 6 for 2 minutes right before joining.

If you want, share the interview role and I’ll draft strong sample answers you can use tonight.`;
  }

  // If we detect a concrete topic or the user is asking for help/advice,
  // prioritize giving practical, situation-specific strategies.
  if (wantsAdvice) {
    const advice = getPracticalAdvice(topic, userInput);

    // Add sentiment-appropriate opening
    if (sentimentResult.sentiment === 'very_negative' || sentimentResult.intensity > 0.7) {
      return `I can hear this is really difficult for you right now. ${advice}`;
    } else if (sentimentResult.sentiment === 'negative') {
      return `I understand this is challenging. ${advice}`;
    }
    return advice;
  }
  
  // For very short responses after multiple exchanges, offer a pivot
  if (wordCount <= 3 && conversationLength >= 4) {
    const pivotOptions = [
      "I hear you. If you'd like, I can give you a concrete 10-minute plan for right now.",
      "Got it. I can help you with immediate steps, or we can unpack the root stress first.",
      "I understand. Want a practical action plan, a mindset reset, or both?"
    ];
    return pivotOptions[conversationLength % pivotOptions.length];
  }
  
  // If user mentions an activity (like trekking), validate and build on it
  if (normalizedInput.includes('trekking') || normalizedInput.includes('hiking') || normalizedInput.includes('walk')) {
    return `That's a great idea! Physical activity like trekking is one of the most effective ways to manage stress. Being in nature and moving your body can really help reset your mind. 

When are you planning to go? Sometimes scheduling it and having something to look forward to can help reduce anxiety in the moment. Plus, the combination of exercise and nature is powerful for mental health.

Is there anything specific about the presentation that's causing the most stress? We can work on that while you plan your trek.`;
  }
  
  // Dynamic responses that never repeat - using conversation length to rotate
  const responseBank = [
    // Solution-oriented (prioritize these)
    "That makes sense. Let's focus on what you can do right now. What's one small step you could take today that would help?",
    "I understand. Many students find it helpful to break things down into smaller pieces. What's the most urgent part of this for you?",
    "Got it. What's worked for you in the past when you've felt this way? Sometimes we already have tools we've forgotten about.",
    
    // Validating
    "What you're going through is really common, especially for students. You're not alone in feeling this way.",
    "It takes strength to acknowledge when you're struggling. That self-awareness is actually a powerful tool.",
    "Your feelings are completely valid. Stress about presentations is really normal, and it doesn't mean you're not capable.",
    
    // Reflective
    "It sounds like this is really weighing on you. What part feels most overwhelming right now?",
    "I'm hearing that this is taking up a lot of mental space. How is it affecting your day-to-day?",
    "From what you're sharing, it seems like there might be some underlying concerns. What's the worst-case scenario you're worried about?",
    
    // Empowering
    "You've handled challenges before - what helped you get through those?",
    "You're reaching out for support, which shows you're taking care of yourself. That's a strength.",
    "What's one thing you know you're good at? Sometimes remembering our strengths helps us tackle new challenges.",
    
    // Educational
    "Presentation anxiety is really common - research shows most people experience it. The good news is there are proven techniques to manage it.",
    "Stress is your body's way of preparing for a challenge. We can work with that energy rather than against it.",
    "The anxiety you're feeling is your nervous system trying to protect you. Understanding that can help you manage it better.",
    
    // Collaborative
    "Let's figure this out together. What would make you feel more prepared?",
    "I'm here to help. What do you need most right now - practical strategies, emotional support, or both?",
    "We can approach this from different angles. What feels like the right starting point for you?"
  ];
  
  // Use conversation length to ensure variety
  return responseBank[conversationLength % responseBank.length];
};

/**
 * Generate fallback analysis when API is unavailable
 */
export const generateFallbackAnalysis = (data: AssessmentData): string => {
  const riskScore = calculateRiskScore(data);
  const riskSnapshot = getRiskVisualization(data);
  const gad = calculateGad7Score(data);
  const phq = calculatePhq9Score(data);

  let analysis = `Thank you for trusting me with this information. I can see you've shared quite a bit about your experience, and I want you to know that what you're going through makes sense given where you are in your academic journey. `;
  
  // Academic stage deep context
  if (data.academicYear === 5) {
    analysis += `As a graduate student, you're navigating a unique set of pressures - the intensity of research, the weight of career decisions, potential financial stress, and often the isolation that comes with specialized work. This stage often brings up questions about identity, competence, and whether you're "good enough" - what's often called imposter syndrome. `;
  } else if (data.academicYear === 4) {
    analysis += `As a senior, you're at a pivotal transition point. There's the pressure to finish strong academically while simultaneously facing the uncertainty of what comes next - career decisions, financial independence, leaving the structure of school. This liminal space between student and graduate can trigger existential questions and anxiety about the future. `;
  } else if (data.academicYear === 3) {
    analysis += `As a junior, you're in the thick of your major coursework, often juggling increased academic rigor with internship applications, career exploration, and the realization that graduation is approaching. This is when many students feel the weight of "getting it right" academically and professionally. `;
  } else if (data.academicYear === 2) {
    analysis += `As a sophomore, you're past the initial adjustment period but now facing decisions about majors, career paths, and deeper academic challenges. This is often when the novelty wears off and the reality of academic demands sets in more fully. `;
  } else if (data.academicYear === 1) {
    analysis += `As a first-year student, you're navigating one of the biggest transitions in life - new independence, new social dynamics, new academic expectations, and often being away from your established support systems. Everything feels new, and that can be both exciting and overwhelming. `;
  }
  
  // Pattern recognition - stress and anxiety connection
  if (data.stressLevel && data.anxietyLevel) {
    if (data.stressLevel >= 4 && data.anxietyLevel >= 4) {
      analysis += `I notice you're experiencing both high stress (${data.stressLevel}/5) and frequent anxiety (${data.anxietyLevel}/5). These often create a cycle where stress triggers anxious thoughts, and those anxious thoughts amplify the stress response. Your body and mind are working hard, and it makes sense that this feels overwhelming. `;
    } else if (data.stressLevel >= 4) {
      analysis += `Your stress levels are elevated (${data.stressLevel}/5), which can impact how you think, feel, and function day-to-day. Stress isn't just mental - it affects your body, your sleep, your relationships, and your ability to focus. `;
    } else if (data.anxietyLevel >= 4) {
      analysis += `You're experiencing frequent anxiety (${data.anxietyLevel}/5), which can feel like your mind is constantly scanning for threats or problems. This hypervigilance is exhausting and can make it hard to be present or enjoy moments. `;
    }
  }
  
  // Sleep and stress connection
  if (data.sleepQuality && data.stressLevel) {
    if (data.sleepQuality <= 2 && data.stressLevel >= 4) {
      analysis += `I also see that your sleep quality is poor (${data.sleepQuality}/5) while your stress is high. This is a common pattern - stress disrupts sleep, and poor sleep makes you more vulnerable to stress. It's like your body and mind can't fully recover, which can make everything feel harder. Breaking this cycle, even in small ways, can have cascading positive effects. `;
    } else if (data.sleepQuality <= 2) {
      analysis += `Your sleep quality is low (${data.sleepQuality}/5), which is foundational to mental health. When we don't sleep well, our emotional regulation, stress tolerance, and cognitive function all suffer. Improving sleep can be one of the most powerful interventions for overall wellbeing. `;
    }
  }
  
  // Social support and pressure connection
  if (data.socialSupport && data.academicPressure) {
    if (data.socialSupport <= 2 && data.academicPressure >= 4) {
      analysis += `You're experiencing high academic pressure (${data.academicPressure}/5) while feeling less satisfied with your social support (${data.socialSupport}/5). This combination can feel particularly isolating - like you're carrying a heavy load without the buffer that strong connections can provide. Social support isn't just nice to have; it's actually protective against the negative effects of stress. `;
    } else if (data.socialSupport <= 2) {
      analysis += `Your social support satisfaction is lower (${data.socialSupport}/5), which means you might be navigating challenges more on your own than would be ideal. Connection and belonging are fundamental human needs, and when those aren't met, everything else can feel harder. `;
    }
  }
  
  // Risk score interpretation
  if (riskScore >= 7) {
    analysis += `Your overall risk score (${riskScore}/10) suggests you're experiencing significant distress across multiple areas. This isn't a judgment - it's information that tells us you're dealing with a lot right now, and you deserve support. The fact that you're here, taking this assessment, shows self-awareness and a willingness to take care of yourself, which are actually protective factors. `;
  } else if (riskScore >= 4) {
    analysis += `Your risk score (${riskScore}/10) indicates you're managing several stressors. This is really common for students, but "common" doesn't mean it's easy or that you should just push through. You're carrying a real load, and it makes sense that it's affecting you. `;
  } else {
    analysis += `Your risk score (${riskScore}/10) suggests you're managing things relatively well overall, though there are still areas where support could help you feel even better. Even when things are "okay," investing in your mental health can prevent future challenges and help you thrive, not just survive. `;
  }
  
  // Strengths identification
  analysis += `I want to highlight something important: You're here. You took the time to complete this assessment, which shows self-awareness, courage, and a commitment to your wellbeing. Those are real strengths. `;
  
  if (data.resourcesAccess === "yes_use") {
    analysis += `I also notice you're already using mental health resources - that's proactive and shows you know how to access support when you need it. `;
  }
  
  // Areas for growth
  if (data.sleepQuality && data.sleepQuality <= 2) {
    analysis += `One area where targeted support could make a real difference is sleep. When we improve sleep, we often see improvements in mood, stress tolerance, and overall functioning. `;
  } else if (data.socialSupport && data.socialSupport <= 2) {
    analysis += `Building stronger social connections could be transformative - not just for emotional support, but for reducing the sense of isolation that can amplify other challenges. `;
  } else if (data.stressLevel && data.stressLevel >= 4) {
    analysis += `Developing more effective stress management strategies could help you feel more in control and less overwhelmed by the demands you're facing. `;
  }
 
  // Screening-based insight (GAD-7 / PHQ-9 style)
  if (gad.category !== 'not_assessed' || phq.category !== 'not_assessed') {
    analysis += `\n\nLooking at your answers to the brief screening questions often used on campuses (similar to the GAD-7 for anxiety and PHQ-9 for mood): `;
    if (gad.category !== 'not_assessed') {
      const gadLabel =
        gad.category === 'minimal' ? 'minimal anxiety' :
        gad.category === 'mild' ? 'mild anxiety' :
        gad.category === 'moderate' ? 'moderate anxiety' :
        'severe anxiety';
      analysis += `your responses fall in the ${gadLabel} range for anxiety. `;
    }
    if (phq.category !== 'not_assessed') {
      const phqLabel =
        phq.category === 'minimal' ? 'minimal depressive symptoms' :
        phq.category === 'mild' ? 'mild depressive symptoms' :
        phq.category === 'moderate' ? 'moderate depressive symptoms' :
        phq.category === 'moderately_severe' ? 'moderately severe depressive symptoms' :
        'severe depressive symptoms';
      analysis += `For mood, your answers fall in the ${phqLabel} range. `;
    }
    analysis += `These ranges are not diagnoses, but they help highlight where anxiety or low mood might be weighing on you most right now so we can focus our support there. `;
  }

  // Help make sense of causes, effects, and ways forward when risk is elevated
  if (
    riskScore >= 4 ||
    (gad.category !== 'minimal' && gad.category !== 'not_assessed') ||
    (phq.category !== 'minimal' && phq.category !== 'not_assessed')
  ) {
    const possibleCauses: string[] = [];
    const possibleEffects: string[] = [];
    const focusAreas: string[] = [];

    if (data.academicPressure && data.academicPressure >= 4) {
      possibleCauses.push('heavy academic or professional pressure (deadlines, grades, future plans)');
      focusAreas.push('breaking big tasks into smaller steps and using study structures like Pomodoro or time‑blocking');
    }
    if (data.stressLevel && data.stressLevel >= 4) {
      possibleCauses.push('overall stress load being consistently high');
      focusAreas.push('building a short daily “reset” routine (movement, breathing, or stepping away from screens)');
    }
    if (data.sleepQuality && data.sleepQuality <= 2) {
      possibleCauses.push('sleep not really giving you full recovery');
      possibleEffects.push('more fatigue, brain fog, and emotional ups and downs during the day');
      focusAreas.push('improving sleep habits (regular schedule, winding‑down routine, limiting late‑night scrolling or studying in bed)');
    }
    if (data.socialSupport && data.socialSupport <= 2) {
      possibleCauses.push('feeling less supported or connected socially than you’d like');
      possibleEffects.push('more isolation, overthinking, and feeling like you have to carry everything alone');
      focusAreas.push('gradually strengthening your support system (checking in with friends/family, joining a group, or using campus resources)');
    }
    if (gad.category === 'moderate' || gad.category === 'severe') {
      possibleEffects.push('your nervous system staying in “high alert” mode, making it harder to relax, focus on coursework, or enjoy downtime');
      focusAreas.push('anxiety‑focused tools like grounding, 4‑7‑8 breathing, and challenging “worst‑case” thoughts with more balanced ones');
    }
    if (phq.category === 'moderate' || phq.category === 'moderately_severe' || phq.category === 'severe') {
      possibleEffects.push('lower motivation, less interest in things you normally enjoy, and more self‑critical thoughts');
      focusAreas.push('gentle activation (small, doable activities you care about), self‑compassion, and, if possible, talking with a professional or campus counselor');
    }

    if (possibleCauses.length > 0 || possibleEffects.length > 0) {
      analysis += `\n\nTo make sense of this, it helps to think in three parts: what might be driving how you feel, how it shows up day‑to‑day, and what can actually help. `;
      if (possibleCauses.length > 0) {
        analysis += `\n\nWhat might be contributing right now: ${possibleCauses.join('; ')}.`;
      }
      if (possibleEffects.length > 0) {
        analysis += `\n\nHow this can affect you as a student: ${possibleEffects.join('; ')}.`;
      }
      if (focusAreas.length > 0) {
        analysis += `\n\nWhere it could help to focus next: ${focusAreas.join('; ')}. You don’t have to fix everything at once—picking one small area to experiment with over the next week is already a meaningful start.`;
      }
    }
  }

  // Quick, student-focused summary
  const summaryParts: string[] = [];
  if (data.stressLevel != null) {
    summaryParts.push(`stress at ${data.stressLevel}/5`);
  }
  if (data.anxietyLevel != null) {
    summaryParts.push(`anxiety at ${data.anxietyLevel}/5`);
  }
  if (data.sleepQuality != null) {
    summaryParts.push(`sleep quality at ${data.sleepQuality}/5`);
  }
  if (data.academicPressure != null) {
    summaryParts.push(`academic pressure at ${data.academicPressure}/5`);
  }
  if (data.socialSupport != null) {
    summaryParts.push(`social support at ${data.socialSupport}/5`);
  }

  if (summaryParts.length > 0) {
    analysis += `\n\nQuick snapshot of how things look right now as a student:\n- ${summaryParts.join(', ')}.\n\n${riskSnapshot}\n`;
  }

  // Hope and direction
  analysis += `Remember, what you're experiencing isn't a character flaw or a sign of weakness - it's a human response to real challenges. And the good news is that these patterns can shift. With the right support and strategies, you can build resilience, improve how you feel, and move toward thriving, not just surviving. You deserve to feel better, and we can work on that together.`;
  
  return analysis;
};
