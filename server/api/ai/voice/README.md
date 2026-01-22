# Next.js API Route - Voice AI

## File Structure

```
server/
├── prompt.ts                    # SYSTEM_PROMPT export
└── api/
    └── ai/
        └── voice/
            └── route.ts         # Next.js API route handler
```

## Usage

This is a Next.js App Router API route. It handles POST requests to `/api/ai/voice`.

### Request

```typescript
POST /api/ai/voice
Content-Type: application/json

{
  "message": "Can I take a loan?",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hello! How can I help?" }
  ],
  "userContext": {
    "planType": "401(k)",
    "accountBalance": 50000
  }
}
```

### Response

```json
{
  "success": true,
  "intent": "LOAN",
  "response": "Yes, most 401(k) plans allow loans. For example, in a typical plan...",
  "nextStep": "What's your current account balance? I'll help you understand your specific loan options.",
  "timestamp": "2024-12-18T12:00:00.000Z"
}
```

## Environment Variables

Create `.env.local`:

```env
OPENAI_API_KEY=sk-your-key-here
```

## Integration

The route automatically:
- Parses JSON responses from OpenAI
- Validates response structure
- Ensures no refusal language
- Provides fallback responses on errors
- Returns structured JSON with intent, response, and nextStep





