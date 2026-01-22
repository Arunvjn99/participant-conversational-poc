# 🚀 Quick Setup - Voice-First Retirement Assistant

## Step 1: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign in or create an account
3. Create a new API key
4. Copy the key (starts with `sk-`)

## Step 2: Configure Environment

Create a `.env` file in the project root:

```env
VITE_OPENAI_API_KEY=sk-your-actual-key-here
```

**Important**: Replace `sk-your-actual-key-here` with your actual API key.

## Step 3: Install Dependencies (if needed)

```bash
npm install
```

## Step 4: Start Development Server

```bash
npm run dev
```

## Step 5: Access Voice Mode

The app will run on `http://localhost:3000` (or the port shown in terminal).

To access the retirement assistant:

1. **Option A**: Navigate to Voice Mode in your app navigation
2. **Option B**: Set app step to `VOICE_MODE` programmatically
3. **Option C**: Add a direct route/button to `/assistant` (if routing is set up)

## ✅ Verification

Once running, you should see:
- A glowing purple/pink/blue orb at the top
- Initial greeting: "Hi, I'm your retirement assistant..."
- Suggested response buttons (25, 30, 35)
- Input bar at bottom with microphone button

## 🎤 Test Voice Features

1. Click the microphone button (blue circle)
2. Say: "Can I take a loan?"
3. AI should respond via voice and text
4. Suggested responses may appear

## 🐛 Troubleshooting

### "OpenAI API key not found"
- Check that `.env` file exists in project root
- Verify key starts with `sk-`
- Restart dev server after creating/editing `.env`

### Voice not working
- Use Chrome, Edge, or Safari (Web Speech API support)
- Grant microphone permissions in browser
- Check browser console for errors

### API errors
- Verify API key is valid and has credits
- Check OpenAI API status: https://status.openai.com
- Review browser console for detailed error messages

## 📚 More Information

See `README_RETIREMENT_ASSISTANT.md` for detailed documentation.





