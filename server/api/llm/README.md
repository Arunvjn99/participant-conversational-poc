# LLM API Service

## Overview

Clean abstraction layer for LLM providers. Currently supports OpenAI, easily extensible to other providers.

## File Structure

```
server/
├── api/
│   └── llm.ts              # LLM API service
└── prompt.ts               # System prompt
```

## Usage

```typescript
import { callLLM } from './api/llm';

const response = await callLLM({
  message: "Can I take a loan?",
  history: [
    { role: "user", content: "Hello" },
    { role: "assistant", content: "Hello! How can I help?" }
  ],
  userContext: {
    planType: "401(k)",
    accountBalance: 50000
  }
});

// Response structure:
// {
//   intent: "LOAN",
//   response: "You can usually borrow up to 50%...",
//   next_step: "Confirm employment status"
// }
```

## Features

- ✅ OpenAI integration (GPT-4o)
- ✅ JSON-only responses (structured output)
- ✅ Error handling with fallbacks
- ✅ Refusal language prevention
- ✅ Intent detection
- ✅ Extensible to other providers

## Environment Variables

```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o
LLM_TEMPERATURE=0.2
```

## Response Format

Always returns:
```typescript
{
  intent: string;        // LOAN, WITHDRAWAL, ENROLLMENT, etc.
  response: string;       // What to say to user
  next_step: string;      // Next guidance step
}
```

## Future: Multiple Providers

Easy to extend:

```typescript
// Add Anthropic support
if (process.env.LLM_PROVIDER === 'anthropic') {
  return await callAnthropic(request);
}
// Default to OpenAI
return await callOpenAI(request);
```





