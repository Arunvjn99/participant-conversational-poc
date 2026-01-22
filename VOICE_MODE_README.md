# 🎤 Voice Mode - Agentic AI System

Production-grade voice-first participant portal with agentic AI that **never refuses** and always provides guidance.

## 🏗️ Architecture Overview

```
Frontend (React/TypeScript)
  └── VoiceMode Component
       ├── Voice Input (Web Speech API)
       ├── Voice Output (Web Speech Synthesis)
       └── Text Fallback Display
            │
            ↓ HTTP POST /chat
            │
Backend (Node.js/Express)
  └── /chat Endpoint
       └── Agentic Orchestrator
            ├── Intent Detection
            ├── Assumption Engine
            ├── Safety Guardrails
            └── LLM Service (OpenAI)
                 └── System Prompt (Never Refuses)
```

## 📁 File Structure

```
participant portal/
├── server/                          # Backend API
│   ├── index.js                    # Express server
│   ├── package.json                # Dependencies
│   ├── handlers/
│   │   ├── chat.js                 # Main chat endpoint
│   │   └── health.js               # Health check
│   ├── agents/
│   │   ├── orchestrator.js         # Single agent orchestrator
│   │   ├── intent-detector.js     # Intent classification
│   │   └── assumption-engine.js   # Standard 401(k) defaults
│   ├── services/
│   │   └── llm.js                  # OpenAI integration
│   └── prompts/
│       └── system-prompt.js        # CRITICAL: Never-refuse prompt
│
└── components/                      # Frontend
    ├── VoiceMode.tsx               # Voice-first UI component
    └── VoiceModePage.tsx           # Full-page wrapper
```

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
npm run dev
```

Server runs on `http://localhost:3001`

### 2. Frontend Setup

The frontend is already integrated. To access voice mode:

```typescript
// In your app, navigate to voice mode:
setUser({ ...user, step: AppStep.VOICE_MODE });
```

Or add a button in your dashboard:
```tsx
<Button onClick={() => setUser({ ...user, step: AppStep.VOICE_MODE })}>
  Voice Mode
</Button>
```

### 3. Environment Variables

Create `server/.env`:
```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

## 🎯 Key Features

### ✅ Never Refuses
The AI **never** says:
- "I don't have enough information"
- "I can't answer that"
- "Please contact support"

Instead, it uses standard 401(k) assumptions and continues the flow.

### ✅ Intent Detection
Automatically detects:
- `loan` - Questions about 401(k) loans
- `withdrawal` - Questions about withdrawals
- `enrollment` - Enrollment process
- `contribution` - Contribution changes
- `general` - General retirement questions

### ✅ Assumption Engine
When user data is missing, uses standard defaults:
- Standard Traditional 401(k) plan
- 50% employer match up to 6% of salary
- $23,000 contribution limit (2024)
- Standard loan terms (50% of vested, max $50k, 5 years)
- Age 59½ withdrawal age

### ✅ Voice-First Interface
- **Voice Input**: Web Speech Recognition API
- **Voice Output**: Web Speech Synthesis API
- **Text Fallback**: Always shows text response
- **Status Indicators**: Listening, Thinking, Speaking

## 📝 System Prompt (Critical)

The system prompt in `server/prompts/system-prompt.js` ensures:

1. **Always provides answers** using standard 401(k) rules
2. **Explains assumptions** clearly but continues flow
3. **Never blocks** with disclaimers or refusals
4. **Guides step-by-step** without asking users to decide
5. **Ends with next step** for smooth flow

### Example Response Patterns:
- "Based on standard 401(k) rules..."
- "In most employer plans..."
- "Typically, here's how this works..."

## 🔌 API Endpoint

### POST `/chat`

**Request:**
```json
{
  "message": "Can I take a loan?",
  "conversationHistory": [
    {
      "role": "user",
      "content": "Hello"
    },
    {
      "role": "assistant",
      "content": "Hello! How can I help you today?"
    }
  ],
  "userContext": {
    "planType": "traditional",
    "contributionRate": 6
  }
}
```

**Response:**
```json
{
  "success": true,
  "response": "Yes, based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest that goes back into your account. Let me guide you through checking your eligibility step by step.",
  "intent": "loan",
  "nextStep": "action_guidance",
  "assumptions": ["standard_401k_plan", "loanMaxPercent", "loanMaxAmount"],
  "timestamp": "2024-12-18T11:30:00.000Z"
}
```

## 🎤 Voice Mode Component

### Usage

```tsx
import { VoiceMode } from './components/VoiceMode';

<VoiceMode
  apiUrl="http://localhost:3001"
  onResponse={(response) => {
    console.log('AI Response:', response);
  }}
  onError={(error) => {
    console.error('Error:', error);
  }}
/>
```

### Props

- `apiUrl` (string, optional): Backend API URL (default: `http://localhost:3001`)
- `onResponse` (function, optional): Callback when AI responds
- `onError` (function, optional): Callback on errors

### Status States

- `idle` - Ready to listen
- `listening` - Recording user speech
- `thinking` - Processing with AI
- `speaking` - Playing AI response

## 🧪 Testing

### Test Questions the AI Must Handle:

1. **"Can I take a loan?"**
   - Should explain loan rules, amounts, terms
   - Never refuse or defer to support

2. **"How much can I withdraw?"**
   - Should explain withdrawal rules, age requirements
   - Use standard IRS rules

3. **"Increase my contribution"**
   - Should guide through contribution change
   - Explain limits and employer match

4. **"What should I do next?"**
   - Should provide specific next step
   - Based on conversation context

5. **"Is this risky?"**
   - Should explain risk in simple terms
   - Provide reassurance and guidance

### Manual Testing

```bash
# Start backend
cd server
npm run dev

# Start frontend (in another terminal)
npm run dev

# Navigate to voice mode in app
# Click voice orb
# Ask: "Can I take a loan?"
# Verify: AI responds with guidance, never refuses
```

## 🔒 Safety Guardrails

1. **No Refusal Language**: System prompt explicitly prevents refusal phrases
2. **Fallback Responses**: API always returns a response, even on errors
3. **Assumption Transparency**: Always explains when using assumptions
4. **Standard Rules**: Uses IRS-standard 401(k) rules, not plan-specific
5. **No Legal Advice**: Explains rules without giving legal/tax advice

## 📊 Example Conversation Flow

```
User: "Can I take a loan?"
AI: "Yes, based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest that goes back into your account. Let me guide you through checking your eligibility step by step. First, I'll help you understand your vested balance."

User: "How much can I borrow?"
AI: "Based on standard 401(k) rules, you can typically borrow up to 50% of your vested balance, with a maximum of $50,000. The exact amount depends on your current vested balance. Most plans also require a minimum loan amount, typically $1,000. Let me help you calculate your specific loan amount. What's your current account balance?"

User: "What happens if I leave my job?"
AI: "Based on standard 401(k) rules, if you leave your job, you have several options. You can leave the money in your current plan if it's over $5,000, roll it over to your new employer's plan, roll it over to an IRA, or take a distribution (which may have taxes and penalties). Let me guide you through each option step by step. What's your situation?"
```

## 🚨 Critical Rules

1. **NEVER** say "I don't have enough information"
2. **NEVER** say "Please contact support"
3. **ALWAYS** use standard 401(k) assumptions
4. **ALWAYS** explain assumptions clearly
5. **ALWAYS** provide a next step
6. **NEVER** ask users to make decisions
7. **ALWAYS** guide step-by-step

## 🔧 Troubleshooting

### Voice Recognition Not Working
- Ensure you're using Chrome, Edge, or Safari
- Check browser permissions for microphone
- Verify HTTPS (required for some browsers)

### API Errors
- Check `OPENAI_API_KEY` in `.env`
- Verify backend is running on correct port
- Check CORS settings match frontend URL

### No Response from AI
- Check browser console for errors
- Verify backend logs for API calls
- Ensure OpenAI API key is valid

## 📚 Next Steps

1. **Add User Context**: Populate `userContext` with actual user data
2. **Streaming Responses**: Enable streaming for faster responses
3. **Voice Cloning**: Use custom voice for better UX
4. **Multi-language**: Add support for Spanish, etc.
5. **Analytics**: Track conversation flows and intents

## 🎯 Demo Checklist

- [ ] Backend running on port 3001
- [ ] OpenAI API key configured
- [ ] Frontend can access voice mode
- [ ] Voice recognition works
- [ ] AI responds to all test questions
- [ ] AI never refuses or defers
- [ ] Text fallback displays correctly
- [ ] Conversation history works

---

**Ready for production demos!** 🚀

The system is designed to handle any question confidently using standard 401(k) rules, ensuring smooth stakeholder demonstrations without dead-ends or refusals.





