# 🎤 Voice-First Agentic AI - Retirement Portal

Production-grade voice-first, zero-UI agentic AI system for US retirement participant portal.

## 🎯 Key Features

- ✅ **Never Refuses**: AI always provides guidance using standard 401(k) rules
- ✅ **Step-by-Step Guidance**: AI guides users automatically, never asks them to decide
- ✅ **Voice-First**: Web Speech API for input/output with text fallback
- ✅ **Safe Defaults**: Uses standard US retirement assumptions when data is missing
- ✅ **Always Responds**: Error handling ensures AI always provides an answer

## 📁 File Structure

```
participant portal/
├── server/
│   ├── index.ts                    # Express API server
│   ├── ai.ts                       # Agentic AI handler
│   └── package.json                # Dependencies
│
└── client/
    ├── useAI.ts                    # React hook for AI
    └── VoiceInput.tsx              # Voice-first component
```

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd server
npm install
```

Create `server/.env`:
```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o
PORT=3001
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Start server:
```bash
npm run dev
# Or: npx tsx index.ts
```

Server runs on `http://localhost:3001`

### 2. Frontend Setup

The components are ready to use:

```tsx
import { VoiceInput } from './client/VoiceInput';

function App() {
  return (
    <VoiceInput
      apiUrl="http://localhost:3001"
      userContext={{
        planType: '401(k)',
        accountBalance: 50000,
      }}
    />
  );
}
```

Or use the hook directly:

```tsx
import { useAI } from './client/useAI';

function MyComponent() {
  const { sendMessage, isLoading, currentResponse } = useAI({
    apiUrl: 'http://localhost:3001',
  });

  const handleSend = async () => {
    await sendMessage("Can I take a loan?");
  };

  return (
    <div>
      <button onClick={handleSend}>Ask</button>
      {isLoading && <p>Thinking...</p>}
      {currentResponse && <p>{currentResponse}</p>}
    </div>
  );
}
```

## 🔌 API Endpoint

### POST `/api/ai`

**Request:**
```json
{
  "message": "Can I take a loan?",
  "conversationHistory": [],
  "userContext": {
    "planType": "401(k)",
    "accountBalance": 50000
  }
}
```

**Response:**
```json
{
  "success": true,
  "response": "Yes, based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest that goes back into your account. What's your current account balance so I can calculate your maximum loan amount?",
  "nextQuestion": "What's your current account balance so I can calculate your maximum loan amount?",
  "assumptions": ["standard_401k_plan", "loan_available"],
  "timestamp": "2024-12-18T12:00:00.000Z"
}
```

## 🎯 System Prompt Behavior

The system prompt enforces:

1. **Never Refuses**: Never says "I don't have enough information"
2. **Guides Step-by-Step**: Asks ONE follow-up question at a time
3. **Uses Safe Defaults**: Assumes standard 401(k) rules when data is missing
4. **Controls Journey**: AI guides, user doesn't decide
5. **Voice-First**: Responses are concise (2-3 sentences) for voice

## 📝 Example Responses

### User: "Can I take a loan?"
**AI:** "Yes, based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest that goes back into your account. What's your current account balance so I can calculate your maximum loan amount?"

### User: "How much can I withdraw?"
**AI:** "Based on standard 401(k) rules, you can start penalty-free withdrawals at age 59½. For Traditional 401(k), you'll pay income tax. For Roth, withdrawals are tax-free. How old are you currently so I can guide you through your specific options?"

### User: "Increase my contribution"
**AI:** "I'll help you increase your contribution. Based on standard 401(k) rules, you can change your contribution percentage anytime. Most people start with 6% to capture the full employer match, then increase by 1% each year. What percentage would you like to contribute?"

## 🔒 Default Assumptions

When user data is missing, the AI uses:

- **Plan type**: 401(k)
- **Loan available**: Yes (standard IRS rules)
- **Max loan**: 50% of vested balance or $50,000 (whichever is less)
- **Early withdrawal penalty**: 10% before age 59½
- **Employer match**: Standard (typically 50% up to 6% of salary)
- **Contributions**: Editable anytime
- **Vesting**: Standard graded vesting schedule

## 🧪 Testing

### Test Questions:

1. "Can I take a loan?"
2. "How much can I withdraw?"
3. "Increase my contribution"
4. "What should I do next?"
5. "Is this risky?"

All should receive confident responses with next steps.

### Manual Test:

```bash
# Start backend
cd server
npm run dev

# In another terminal, test API
curl -X POST http://localhost:3001/api/ai \
  -H "Content-Type: application/json" \
  -d '{"message": "Can I take a loan?"}'
```

## 🎤 Voice Input Component

### Props:

- `apiUrl` (string, optional): Backend API URL
- `onResponse` (function, optional): Callback when AI responds
- `onError` (function, optional): Callback on errors
- `userContext` (object, optional): User context data

### Status States:

- `idle` - Ready to listen
- `listening` - Recording speech
- `thinking` - Processing with AI
- `speaking` - Playing response

## 🔧 Troubleshooting

### Backend Not Starting
- Check Node.js version (18+)
- Verify `OPENAI_API_KEY` in `.env`
- Check port 3001 is available

### Voice Recognition Not Working
- Use Chrome, Edge, or Safari
- Check microphone permissions
- HTTPS required for some browsers

### API Errors
- Verify backend is running
- Check CORS settings
- Verify OpenAI API key

## 📚 Dependencies

### Backend:
- `express` - Web server
- `openai` - OpenAI API client
- `cors` - CORS middleware
- `dotenv` - Environment variables

### Frontend:
- `react` - UI framework
- Web Speech API (browser built-in)

## 🚨 Critical Rules

1. ✅ NEVER say "I don't have enough information"
2. ✅ NEVER say "Please contact support"
3. ✅ ALWAYS use standard 401(k) assumptions
4. ✅ ALWAYS provide a next step
5. ✅ NEVER ask users to make decisions
6. ✅ ALWAYS guide step-by-step

## 🎉 Ready for Demos!

The system is **production-ready** and designed for smooth stakeholder demonstrations. It handles any question confidently using standard 401(k) rules, ensuring no dead-ends or refusals.

---

**Built for production-grade voice-first retirement guidance** 🚀





