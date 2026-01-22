# AI API Setup Guide

This guide explains how to set up AI integration for the Voice Assistant using Google's Gemini API.

## Prerequisites

- A Google API key (get one at https://makersuite.google.com/app/apikey)
- Node.js and npm installed

## Setup Steps

### 1. Create `.env` file

Create a `.env` file in the root directory of the project:

```bash
# Google Gemini API Configuration
VITE_GEMINI_API_KEY=AIzaSyCkLowRZDlef26YBTG1mDP5qZNOSiIDZ2Y

# Optional: Specify which Gemini model to use (default: gemini-2.0-flash-exp)
# Options: gemini-2.0-flash-exp, gemini-1.5-flash, gemini-1.5-pro
VITE_GEMINI_MODEL=gemini-2.0-flash-exp
```

### 2. Add your API key

Replace the API key above with your actual Google API key (or use the one provided).

**Important:** Never commit your `.env` file to version control. It's already in `.gitignore`.

### 3. Restart the dev server

After creating/updating the `.env` file, restart your development server:

```bash
npm run dev
```

## How It Works

- **With API Key**: The assistant uses Google's Gemini models to provide intelligent, context-aware responses to any retirement-related questions.

- **Without API Key**: The assistant falls back to predefined responses for common questions (loans, withdrawals, contributions, etc.).

## Model Options

- `gemini-2.0-flash-exp` (default) - Latest experimental model, fast and capable
- `gemini-1.5-flash` - Fast and efficient
- `gemini-1.5-pro` - More capable, better for complex questions

## Troubleshooting

### API Key Not Working

1. Check that your `.env` file is in the root directory
2. Verify the API key starts with `AIza`
3. Make sure you've restarted the dev server after adding the key
4. Check the browser console for error messages
5. Ensure Gemini API is enabled in your Google Cloud Console

### Fallback Mode

If the API call fails for any reason (network issues, invalid key, rate limits), the assistant automatically falls back to predefined responses. Check the browser console for error details.

### Rate Limits

Google Gemini has rate limits based on your account tier. If you hit rate limits:
- Wait a few minutes and try again
- Check your Google Cloud Console quotas
- The assistant will automatically use fallback responses during rate limit errors

## Security Notes

- **Never commit your `.env` file** - It contains sensitive API keys
- The API key is exposed in the frontend code (this is normal for client-side apps)
- Consider using a backend proxy for production to keep the API key server-side

## Cost Considerations

- Gemini API has generous free tier limits
- Check your usage at https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas

