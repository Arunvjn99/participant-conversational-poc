# 🚀 Quick Setup Guide - Voice-First Agentic AI

## Step 1: Backend Setup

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

Start backend:
```bash
npm run dev
```

Backend will run on `http://localhost:3001`

## Step 2: Test Backend

```bash
curl -X POST http://localhost:3001/api/ai \
  -H "Content-Type: application/json" \
  -d '{"message": "Can I take a loan?"}'
```

Expected response:
```json
{
  "success": true,
  "response": "Yes, based on standard 401(k) rules...",
  "nextQuestion": "What's your current account balance...",
  "assumptions": ["standard_401k_plan", "loan_available"]
}
```

## Step 3: Use in Frontend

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

## Step 4: Test Voice Mode

1. Open your app in Chrome/Edge/Safari
2. Click the voice orb
3. Say: "Can I take a loan?"
4. AI responds via voice and text

## ✅ Verification Checklist

- [ ] Backend running on port 3001
- [ ] OpenAI API key configured
- [ ] `/api/ai` endpoint responds
- [ ] Voice input works in browser
- [ ] AI responds to questions
- [ ] AI never refuses or defers

## 🎯 Test Questions

Try these to verify behavior:

1. "Can I take a loan?"
2. "How much can I withdraw?"
3. "Increase my contribution"
4. "What should I do next?"

All should receive confident responses with next steps.

---

**Ready for demos!** 🎉





