# Assistant API Implementation

## Overview

This document describes the complete implementation of the agentic AI assistant system that replaces fixed-question responses with real LLM-powered guidance.

## Architecture

### Backend

1. **`server/api/assistant.ts`** - New endpoint handler
   - Handles POST `/api/assistant`
   - Input: `{ message: string, history?: Array<{role, content}> }`
   - Output: `{ response: string }`
   - Uses LLM service with plain text mode

2. **`server/index.ts`** - Express server
   - Added `/api/assistant` route
   - Handles CORS and error responses

3. **`server/api/llm.ts`** - LLM service
   - Supports both JSON mode (for `/api/ai/voice`) and plain text mode (for `/api/assistant`)
   - Uses `userContext.jsonMode` flag to switch modes
   - Always ensures responses never refuse

4. **`server/prompt.ts`** - System prompt
   - Comprehensive prompt that enforces agentic behavior
   - Never refuses, always guides
   - Uses standard US 401(k) assumptions when data is missing

### Frontend

1. **`hooks/useRetirementAssistant.ts`** - React hook
   - **REMOVED**: Frontend OpenAI calls
   - **ADDED**: Backend API calls to `/api/assistant`
   - Handles conversation history
   - Extracts next questions and assumptions

2. **`components/RetirementAssistant.tsx`** - UI component
   - **REMOVED**: Hardcoded enrollment greeting
   - **ADDED**: LLM-powered initial greeting
   - Voice and text input both work
   - Auto-speaks responses

## Key Changes

### Removed Hardcoded Logic

- ❌ Fixed enrollment questions (e.g., "how old are you?")
- ❌ Frontend OpenAI API calls
- ❌ Hardcoded initial greeting

### Added Real LLM Integration

- ✅ Backend `/api/assistant` endpoint
- ✅ Handles ANY user question (loans, withdrawals, contributions, etc.)
- ✅ Dynamic intent detection
- ✅ Step-by-step guidance
- ✅ Never refuses or says "I don't know"

## API Usage

### Backend Endpoint

```typescript
POST /api/assistant
Content-Type: application/json

{
  "message": "I want to take a loan",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hello! I'm your retirement assistant..." }
  ]
}

Response:
{
  "response": "I'll help you understand your loan options. For example, in a typical 401(k) plan, you can borrow up to 50% of your vested balance, with a maximum of $50,000. What's your current account balance?"
}
```

### Frontend Hook Usage

```typescript
const { sendMessage, isLoading, currentResponse } = useRetirementAssistant();

// Send any question
await sendMessage("I want to take a loan");
await sendMessage("How much can I withdraw?");
await sendMessage("Increase my contribution");
```

## Environment Variables

Backend (`.env`):
```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

Frontend (`.env`):
```
VITE_API_URL=http://localhost:3001
```

## Testing

1. Start backend:
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. Start frontend:
   ```bash
   npm install
   npm run dev
   ```

3. Test voice or text input:
   - "I want to take a loan"
   - "How much can I withdraw?"
   - "Increase my contribution"
   - "What should I do next?"

## Behavior Rules

The AI:
- ✅ Handles ANY retirement-related question
- ✅ Never says "I don't know" or "I can't help"
- ✅ Uses standard US 401(k) assumptions when data is missing
- ✅ Guides step-by-step without forcing decisions
- ✅ Keeps responses concise (2-4 sentences) for voice
- ✅ Always ends with a guiding next step

## Files Created/Modified

### Created
- `server/api/assistant.ts` - New assistant endpoint

### Modified
- `server/index.ts` - Added `/api/assistant` route
- `server/api/llm.ts` - Added plain text mode support
- `server/prompt.ts` - Enhanced system prompt
- `hooks/useRetirementAssistant.ts` - Switched to backend API
- `components/RetirementAssistant.tsx` - Removed hardcoded greeting

## Next Steps

1. Test with various questions
2. Monitor API responses for quality
3. Adjust system prompt if needed
4. Add error handling improvements
5. Consider adding conversation context persistence





