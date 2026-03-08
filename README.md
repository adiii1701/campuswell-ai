# CampusWell AI

A modern, intelligent mental health support chatbot for students built with React, TypeScript, and advanced AI.

## 🧠 AI-Powered Intelligence

CampusWell AI uses **multiple layers of artificial intelligence** to provide genuinely intelligent, context-aware mental health support:

### 1. **Ollama Empathetic-AI Model** (Primary)
- Specialized mental health conversational model (`seabass118/empathetic-ai`)
- Trained specifically for empathetic, therapeutic interactions
- Runs locally for privacy and speed
- Automatically detected if available

### 2. **Anthropic Claude API** (Fallback)
- High-quality conversational AI for complex scenarios
- Provides nuanced, context-aware responses
- Requires API key (optional)

### 3. **Session-Based Conversation Memory**
- Tracks topics discussed to prevent repetitive loops
- Records advice given to avoid redundancy
- Monitors emotion progression across the conversation
- Detects if user is stuck on the same concern
- Identifies emotional deterioration patterns

### 4. **Advanced NLP Analysis**
- **compromise.js**: Extracts verbs, adjectives, topics, questions, and patterns
- **sentiment.js**: Enhanced sentiment scoring with positive/negative token analysis
- **didyoumean2**: Fuzzy matching for typos, Gen Z slang, and texting-style input
- Detects uncertainty, frustration, and specific concerns
- Identifies help type (practical vs emotional)
- Recognizes urgency and time-sensitive situations

### 5. **Intelligent Response Generation**
- **Validation-First Approach**: Always validates emotions before giving advice
- **Pattern Detection**: Identifies multi-task scenarios, catastrophic thinking, etc.
- **Context-Aware Follow-ups**: Asks smart questions based on what user shared
- **Action Plans**: Creates trackable, multi-step plans for complex situations
- **Anti-Loop Logic**: Detects repetitive conversations and pivots approach
- **Streaming Responses**: Character-by-character output for natural feel

### 6. **Emotion & Crisis Detection**
- Real-time sentiment analysis with intensity scoring
- Crisis keyword detection with immediate intervention
- Emotion progression tracking over time
- Proactive intervention when distress increases

### 7. **Therapeutic Frameworks**
- CBT (Cognitive Behavioral Therapy)
- ACT (Acceptance and Commitment Therapy)
- DBT (Dialectical Behavior Therapy)
- MI (Motivational Interviewing)

### 8. **Mental Health Assessments**
- GAD-7 (Generalized Anxiety Disorder screening)
- PHQ-9 (Patient Health Questionnaire for Depression)
- Custom risk scoring with qualitative categories
- Personalized insights with causes, effects, and focus areas

## 🚀 Key Features

- **Multi-Model AI**: Ollama + Anthropic + Intelligent Fallbacks
- **Crisis Detection**: Automatic detection with immediate support resources
- **Personalized Assessment**: GAD-7, PHQ-9, and custom risk analysis
- **Evidence-Based**: Research-backed therapeutic frameworks
- **Conversation Memory**: Prevents loops, tracks patterns, detects deterioration
- **Natural Language**: Handles typos, slang, and casual texting
- **Dark/Light Theme**: Beautiful, accessible UI
- **Responsive Design**: Works on all devices

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation

1. Navigate to the project directory:
```bash
cd ~/Desktop/campuswell-ai
```

2. Install dependencies:
```bash
npm install
```

## 🏃 Running the Application

Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000` in your browser.

## 🔧 Configuration

### Option 1: Ollama Empathetic-AI (Recommended)

For the best mental health conversational experience, use the specialized Ollama model:

1. **Install Ollama**: Download from [ollama.ai](https://ollama.ai)

2. **Pull the Empathetic-AI model**:
```bash
ollama pull seabass118/empathetic-ai
```

3. **Start Ollama** (runs on `http://localhost:11434` by default)

4. **Optional**: Create `.env` file to customize Ollama URL:
```bash
REACT_APP_OLLAMA_URL=http://localhost:11434
```

CampusWell AI will automatically detect and use Ollama if available!

### Option 2: Anthropic Claude API (Fallback)

For AI functionality without Ollama, create a `.env` file:

```bash
REACT_APP_ANTHROPIC_API_KEY=your_api_key_here
```

Get your API key from [Anthropic Console](https://console.anthropic.com/)

### Option 3: Intelligent Fallbacks (No Setup)

The app works without any API keys using advanced NLP-powered fallback responses with:
- Conversation memory
- Pattern detection
- Emotion tracking
- Context-aware responses

## 📁 Project Structure

```
campuswell-ai/
├── public/              # Static assets
├── src/
│   ├── services/        # AI & API services
│   │   ├── anthropicApi.ts      # Anthropic Claude integration
│   │   └── ollamaApi.ts         # Ollama Empathetic-AI integration
│   ├── types/          # TypeScript type definitions
│   │   └── index.ts    # All interfaces (ConversationMemory, ActionPlan, etc.)
│   ├── utils/          # AI & utility functions
│   │   ├── assessment.ts            # Risk scoring, GAD-7, PHQ-9
│   │   ├── conversationMemory.ts    # Session memory & pattern detection
│   │   ├── crisisDetection.ts       # Crisis keyword detection
│   │   ├── fallbackResponses.ts     # Intelligent fallback logic
│   │   ├── intelligentResponse.ts   # Multi-layer AI response generation
│   │   ├── intentDetection.ts       # Intent & topic extraction
│   │   ├── nlpEnhanced.ts           # NLP analysis (compromise, sentiment)
│   │   ├── sentimentAnalysis.ts     # Emotion & sentiment detection
│   │   ├── therapeuticFrameworks.ts # CBT, ACT, DBT, MI techniques
│   │   └── userProfile.ts           # User profiling & personalization
│   ├── CampusWellAI.tsx  # Main component
│   ├── App.js            # App entry point
│   ├── index.js         # React DOM render
│   └── index.css        # Tailwind CSS + animations
├── .env.example         # Environment variable template
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── tailwind.config.js   # Tailwind CSS config
└── postcss.config.js    # PostCSS config
```

## 🛠️ Built With

### Core Technologies
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### AI & NLP Libraries
- **Ollama** - Local mental health AI model (seabass118/empathetic-ai)
- **Anthropic Claude** - Advanced conversational AI
- **compromise** - Natural language processing
- **sentiment** - Sentiment analysis
- **didyoumean2** - Fuzzy string matching for typos/slang

## 📝 Available Scripts

- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App (irreversible)

## 🆘 Crisis Resources

If you or someone you know is in crisis:
- **988 Suicide & Crisis Lifeline**: Call or text 988 (24/7)
- **Crisis Text Line**: Text HOME to 741741
- **Emergency Services**: 911 for immediate danger

## 📄 License

This project is for educational purposes.

## 👤 Author

CampusWell AI Development Team

---

**Note**: This is a support tool and not a replacement for professional mental health care. Always seek professional help when needed.
