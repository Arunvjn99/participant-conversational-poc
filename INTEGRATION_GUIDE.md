# 🔌 Integration Guide - LLM-Powered Voice AI

## Overview

This guide shows you how to replace your fixed-question voice feature with real LLM-powered agentic AI that handles **ANY** user question.

## 🎯 What Changed

**Before:** Voice feature responded only to fixed questions  
**After:** Voice feature uses real LLM and handles ANY retirement-related question

## 📁 Files Created/Modified

### New Files:
1. `server/api/voice.ts` - Backend API handler with system prompt
2. `hooks/useAiAssistantLLM.ts` - LLM-powered hook (replacement)
3. `INTEGRATION_GUIDE.md` - This file

### Modified Files:
1. `server/index.ts` - Added `/api/ai/voice` endpoint

## 🚀 Integration Steps

### Step 1: Backend Setup

1. **Install dependencies** (if not already done):
```bash
cd server
npm install
```

2. **Create/update `.env` file**:
```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

3. **Start backend**:
```bash
npm run dev
```

Backend will run on `http://localhost:3001`

### Step 2: Update Frontend Hook

**Option A: Replace the hook** (Recommended)

In your components that use `useAiAssistant`, change the import:

```typescript
// OLD:
import { useAiAssistant } from '../hooks/useAiAssistant';

// NEW:
import { useAiAssistant } from '../hooks/useAiAssistantLLM';
```

**Option B: Update existing hook** (Alternative)

Copy the `queryAssistant` function from `useAiAssistantLLM.ts` into your existing `useAiAssistant.ts`:

```typescript
// In useAiAssistant.ts, replace queryAssistant with:

const queryAssistant = async (query: string): Promise<AIQueryResult> => {
  // Call real LLM API
  const response = await fetch('http://localhost:3001/api/ai/voice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: query,
      conversationHistory: [], // Add conversation history if you track it
      userContext: {}, // Add user context from your app state
    }),
  });

  const data = await response.json();
  
  return {
    id: `ai_${Date.now()}`,
    answer: data.response,
    confidence: 0.9,
    provenance: 'llm',
    timestamp: new Date(),
  };
};
```

### Step 3: Test Integration

Your existing voice components should work immediately:

1. **CentralAiSearch** - Voice input already works, now uses LLM
2. **AiAssistantPanel** - Voice input already works, now uses LLM

**Test with ANY question:**
- "Can I take a loan?"
- "How much can I withdraw?"
- "What happens if I leave my job?"
- "Should I increase my contribution?"
- "Explain Roth vs Traditional"

All questions will get real LLM responses!

## 🔌 Integration Points

### Where Voice Input Happens

1. **CentralAiSearch.tsx** (line ~233):
   - `handleVoiceInput()` → sets `query` → calls `queryAssistant(query)`
   - ✅ Already integrated - just update the hook import

2. **AiAssistantPanel.tsx** (line ~189):
   - `handleVoiceInput()` → sets `input` → calls `handleSend()` → calls `queryAssistant(input)`
   - ✅ Already integrated - just update the hook import

### API Call Flow

```
User speaks → Web Speech API → Transcript → queryAssistant() 
→ POST /api/ai/voice → OpenAI GPT-4o → Response 
→ Display in UI + Speak via Web Speech Synthesis
```

## 📝 Code Examples

### Example 1: Using in CentralAiSearch

```typescript
// In CentralAiSearch.tsx
import { useAiAssistant } from '../hooks/useAiAssistantLLM'; // Updated import

const { queryAssistant } = useAiAssistant();

// When voice input is received:
recognitionRef.current.onresult = (event: any) => {
  const transcript = event.results[0][0].transcript;
  setQuery(transcript);
  
  // This now calls real LLM - handles ANY question
  queryAssistant(transcript).then(result => {
    // Display result.answer in UI
    // Speak result.answer via Web Speech Synthesis
  });
};
```

### Example 2: Sending User Context

To provide user context to the LLM (for better responses):

```typescript
// In useAiAssistantLLM.ts, update userContext:
const userContext = {
  planType: userState.selectedPlanId, // e.g., 'traditional' or 'roth'
  accountBalance: userState.currentBalance, // e.g., 50000
  age: userState.profile.currentAge, // e.g., 35
  contributionRate: userState.contributionRate, // e.g., 6
};

// Pass to API:
await queryLLM(query, conversationHistory, userContext);
```

### Example 3: Handling Response

```typescript
const result = await queryAssistant("Can I take a loan?");

// result.answer contains LLM response:
// "Yes, most 401(k) plans allow loans. For example, in a typical plan..."

// Display in UI
setCurrentResponse(result.answer);

// Speak via Web Speech Synthesis
const utterance = new SpeechSynthesisUtterance(result.answer);
window.speechSynthesis.speak(utterance);
```

## 🎯 System Prompt Behavior

The system prompt in `server/api/voice.ts` ensures:

1. ✅ **Never Refuses**: Always provides guidance
2. ✅ **Uses Examples**: Frames assumptions as "For example, in a typical 401(k) plan..."
3. ✅ **Guides Step-by-Step**: Never lets user make final decisions
4. ✅ **Professional Tone**: Calm, financial advisor style
5. ✅ **No Hallucinations**: Never makes up exact numbers without framing as estimates

## 🧪 Testing

### Test Questions (ANY of these work):

1. "Can I take a loan?"
2. "How much can I withdraw?"
3. "What happens if I leave my job?"
4. "Should I increase my contribution?"
5. "Explain Roth vs Traditional"
6. "What's the difference between 401(k) and IRA?"
7. "Can I change my investments?"
8. "What is vesting?"

**All should receive confident, guided responses!**

### Manual API Test:

```bash
curl -X POST http://localhost:3001/api/ai/voice \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Can I take a loan?",
    "conversationHistory": [],
    "userContext": {}
  }'
```

Expected response:
```json
{
  "success": true,
  "response": "Yes, most 401(k) plans allow loans. For example, in a typical plan...",
  "assumptions": ["using_typical_401k_example"],
  "timestamp": "2024-12-18T12:00:00.000Z"
}
```

## 🔧 Troubleshooting

### Backend Not Starting
- Check `OPENAI_API_KEY` in `.env`
- Verify Node.js version (18+)
- Check port 3001 is available

### API Errors
- Verify backend is running: `curl http://localhost:3001/health`
- Check CORS settings match your frontend URL
- Verify OpenAI API key is valid

### Voice Not Working
- Check browser support (Chrome/Edge/Safari)
- Verify microphone permissions
- Check HTTPS (required for some browsers)

### Responses Not Appearing
- Check browser console for errors
- Verify API endpoint: `/api/ai/voice`
- Check network tab for API calls

## ✅ Verification Checklist

- [ ] Backend running on port 3001
- [ ] OpenAI API key configured
- [ ] `/api/ai/voice` endpoint responds
- [ ] Hook import updated in components
- [ ] Voice input works
- [ ] LLM responds to ANY question
- [ ] Responses are spoken via Web Speech Synthesis
- [ ] No "I don't know" responses

## 🎉 You're Done!

Your voice feature now handles **ANY** user question with real LLM-powered guidance. The UI remains unchanged - only the backend logic was replaced.

---

**Questions?** Check the code comments in `server/api/voice.ts` for detailed explanations.





