# Gemini API Setup Guide

This guide explains how to configure the server to use Google Gemini API instead of (or alongside) OpenAI.

## Quick Setup

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Add Gemini API key to `.env` file:**
   ```env
   GEMINI_API_KEY=your-gemini-api-key-here
   GEMINI_MODEL=gemini-2.0-flash-exp
   ```

3. **Choose your provider:**
   - **Option A: Use Gemini only** - Set `GEMINI_API_KEY` (and optionally `LLM_PROVIDER=gemini`)
   - **Option B: Use OpenAI only** - Set `OPENAI_API_KEY` (default)
   - **Option C: Explicitly choose** - Set `LLM_PROVIDER=gemini` or `LLM_PROVIDER=openai`

## Environment Variables

### Required
- `GEMINI_API_KEY` - Your Google Gemini API key (get it from [Google AI Studio](https://makersuite.google.com/app/apikey))

### Optional
- `GEMINI_MODEL` - Gemini model to use (default: `gemini-2.0-flash-exp`)
  - Options: `gemini-2.0-flash-exp`, `gemini-1.5-pro`, `gemini-1.5-flash`, etc.
- `LLM_PROVIDER` - Force a specific provider: `gemini` or `openai`
  - If not set, defaults to `gemini` if `GEMINI_API_KEY` exists, otherwise `openai`

### Example `.env` file:
```env
# Gemini Configuration
GEMINI_API_KEY=your-api-key-here
GEMINI_MODEL=gemini-2.0-flash-exp
LLM_PROVIDER=gemini

# OpenAI Configuration (optional, for fallback)
OPENAI_API_KEY=your-openai-key-here
OPENAI_MODEL=gpt-4o

# Server Configuration
PORT=3001
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

## How It Works

The server automatically detects which provider to use:

1. If `LLM_PROVIDER` is set, it uses that provider
2. If `GEMINI_API_KEY` is set and `LLM_PROVIDER` is not set, it defaults to Gemini
3. Otherwise, it uses OpenAI (if `OPENAI_API_KEY` is set)

## Testing

1. Start the server:
   ```bash
   npm run dev
   ```

2. Check the console output - it should show:
   ```
   🤖 LLM Provider: GEMINI
      Gemini Model: gemini-2.0-flash-exp
   ✅ Gemini API key configured
   ```

3. Test the API:
   ```bash
   curl -X POST http://localhost:3001/api/ai/voice \
     -H "Content-Type: application/json" \
     -d '{"message": "Can I take a loan?"}'
   ```

## Supported Endpoints

All LLM endpoints now support Gemini:
- `/api/ai/voice` - Voice AI endpoint
- `/api/assistant` - Assistant endpoint
- Any endpoint using `callLLM()` from `server/api/llm.ts`

## Troubleshooting

### "No LLM provider configured"
- Make sure either `GEMINI_API_KEY` or `OPENAI_API_KEY` is set in your `.env` file
- Restart the server after adding the key

### "Gemini client not initialized"
- Check that `GEMINI_API_KEY` is correctly set in `.env`
- Verify the API key is valid at [Google AI Studio](https://makersuite.google.com/app/apikey)

### JSON parsing errors with Gemini
- Gemini may sometimes return markdown-wrapped JSON
- The code automatically strips markdown, but if issues persist, try a different model

## Model Recommendations

- **`gemini-2.0-flash-exp`** (default) - Fast, good for voice responses
- **`gemini-1.5-pro`** - More capable, better for complex queries
- **`gemini-1.5-flash`** - Balanced speed and capability

## Next Steps

After setting up Gemini, your voice AI will automatically use it for all requests. No code changes needed!
