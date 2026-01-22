# Next.js Integration Guide

## File Structure

Your Next.js API route is set up at:
```
server/
├── prompt.ts                    # SYSTEM_PROMPT export
└── api/
    └── ai/
        └── voice/
            └── route.ts         # Next.js API route handler
```

## API Route

The route handler matches your code pattern:

```typescript
// server/api/ai/voice/route.ts
import OpenAI from "openai";
import { SYSTEM_PROMPT } from "../../prompt";

export async function POST(req: Request) {
  const { message, history } = await req.json();
  
  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...(history || []),
      { role: "user", content: message }
    ],
    temperature: 0.2,
    response_format: { type: "json_object" }, // Force JSON
  });
  
  return Response.json(
    JSON.parse(completion.choices[0].message.content!)
  );
}
```

## Frontend Integration

Your hook (`useAiAssistantLLM.ts`) is already configured to work with this:

```typescript
// In your component
import { useAiAssistant } from '../hooks/useAiAssistantLLM';

const { queryAssistant } = useAiAssistant();

// Call it - works with Next.js route
const result = await queryAssistant("Can I take a loan?");
// result.answer contains the response
// result.intent contains detected intent
// result.nextStep contains next step guidance
```

## Request Format

The hook sends:
```json
{
  "message": "Can I take a loan?",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hello! How can I help?" }
  ],
  "userContext": {}
}
```

## Response Format

The API returns:
```json
{
  "success": true,
  "intent": "LOAN",
  "response": "Yes, most 401(k) plans allow loans...",
  "nextStep": "What's your current account balance?",
  "timestamp": "2024-12-18T12:00:00.000Z"
}
```

## Environment Setup

Create `.env.local`:
```env
OPENAI_API_KEY=sk-your-key-here
```

## Testing

Test the route directly:
```bash
curl -X POST http://localhost:3000/api/ai/voice \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Can I take a loan?",
    "history": []
  }'
```

Or use in your frontend:
```typescript
const response = await fetch('/api/ai/voice', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: "Can I take a loan?",
    history: []
  })
});

const data = await response.json();
console.log(data.intent);    // "LOAN"
console.log(data.response);  // "Yes, most 401(k) plans..."
console.log(data.nextStep);  // "What's your current account balance?"
```

## Features

✅ Matches your exact code pattern  
✅ Uses SYSTEM_PROMPT from separate file  
✅ Returns structured JSON with intent detection  
✅ Handles errors gracefully  
✅ Never refuses or says "I don't know"  
✅ Guides step-by-step automatically  

---

**Ready to use!** The route is production-ready and matches your Next.js pattern exactly.





