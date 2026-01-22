# Quick Deploy to Netlify

## 🚀 5-Minute Deployment

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Ready for Netlify deployment"
git push origin main
```

### Step 2: Connect to Netlify
1. Go to [app.netlify.com](https://app.netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect GitHub → Select your repository
4. Netlify will auto-detect settings from `netlify.toml`

### Step 3: Set Environment Variables
In Netlify dashboard → Site settings → Environment variables:
```
VITE_GEMINI_API_KEY = your_api_key_here
VITE_GEMINI_MODEL = gemini-2.0-flash-exp
```

### Step 4: Deploy
Click "Deploy site" → Wait for build → Done! 🎉

## 📋 Build Settings (Auto-detected)

- **Build command**: `npm install && npm run build`
- **Publish directory**: `dist`
- **Node version**: 18

## 🔑 Required Environment Variables

| Variable | Value |
|----------|-------|
| `VITE_GEMINI_API_KEY` | Your Gemini API key |
| `VITE_GEMINI_MODEL` | `gemini-2.0-flash-exp` |

## ✅ Verify Deployment

1. Check build logs for errors
2. Test Voice Assistant
3. Test Enrollment flow
4. Test Loan application flow

## 📚 Full Guide

See `NETLIFY_DEPLOYMENT.md` for detailed instructions.
