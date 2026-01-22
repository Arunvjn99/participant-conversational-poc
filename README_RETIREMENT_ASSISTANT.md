# 🎤 Voice-First Retirement Assistant

A zero-UI, agentic AI experience for US retirement participant portal. Built with React + TypeScript, OpenAI GPT-4o, and Web Speech API.

## 🎯 Features

- ✅ **Voice-First**: Web Speech API for voice input/output with text fallback
- ✅ **Agentic AI**: OpenAI GPT-4o integration with intelligent retirement guidance
- ✅ **Zero-UI Concept**: Conversation-driven interface, minimal visual elements
- ✅ **Never Blocks**: Always provides guidance using standard US retirement assumptions
- ✅ **Step-by-Step Guidance**: Guides users through actions without making decisions
- ✅ **Frontend-Only**: No backend required - direct OpenAI API calls from browser

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up OpenAI API Key

Create a `.env` file in the project root:

```env
VITE_OPENAI_API_KEY=sk-your-openai-api-key-here
```

Get your API key from: https://platform.openai.com/api-keys

### 3. Run the Application

```bash
npm run dev
```

### 4. Access Voice Mode

Navigate to Voice Mode in your app, or add this to your routing:

```tsx
import { RetirementAssistantPage } from './pages/RetirementAssistantPage';

// In your router or App component:
<Route path="/assistant" element={<RetirementAssistantPage />} />
```

Or set the app step to `VOICE_MODE`:

```tsx
setUser({ ...user, step: AppStep.VOICE_MODE });
```

## 📁 Architecture

```
participant portal/
├── services/
│   ├── openaiService.ts          # OpenAI GPT-4o API client
│   └── retirementAgent.ts        # Agentic prompt system
├── hooks/
│   └── useRetirementAssistant.ts # React hook for AI assistant
├── components/
│   └── RetirementAssistant.tsx   # Main voice-first component
└── pages/
    └── RetirementAssistantPage.tsx # Page wrapper
```

## 🎨 Design Philosophy

**Zero-UI Concept**: The interface is minimal and conversation-focused:
- AI visual representation (glowing orb) at the top
- Large, centered conversation text
- Suggested response buttons (when applicable)
- Input bar at the bottom (voice + text)

## 🤖 AI Behavior

The retirement assistant:

1. **Never Refuses**: Always provides guidance using standard 401(k) rules
2. **Uses Assumptions**: When plan data is missing, uses standard US retirement defaults
3. **Explains Clearly**: States assumptions in simple language
4. **Guides Step-by-Step**: Walks users through actions without making decisions
5. **Asks Clarifying Questions**: One question at a time to gather needed information

### Standard Assumptions Used:

- Plan Type: Traditional 401(k) with employer match
- Employer Match: 50% match up to 6% of salary
- Contribution Limit: $23,000/year (2024 limit)
- Loan: Up to 50% of vested balance, max $50,000, 5-year repayment
- Withdrawal Age: 59½ for penalty-free withdrawals
- Early Withdrawal Penalty: 10% + income tax

## 🎤 Voice Features

- **Voice Input**: Click microphone button to speak
- **Voice Output**: AI responses are automatically spoken (can be muted)
- **Text Fallback**: Always shows text responses
- **Status Indicators**: Visual feedback for listening/thinking/speaking states

## 🔧 Configuration

### Environment Variables

- `VITE_OPENAI_API_KEY`: Your OpenAI API key (required)

### Browser Support

Voice features require:
- Chrome, Edge, or Safari (for Web Speech API)
- Microphone permissions
- HTTPS (or localhost for development)

## 📝 Example Usage

```tsx
import { RetirementAssistant } from './components/RetirementAssistant';

function App() {
  return (
    <RetirementAssistant
      onResponse={(response) => {
        console.log('AI Response:', response);
      }}
      onError={(error) => {
        console.error('Error:', error);
      }}
    />
  );
}
```

## 🧪 Testing

Try these questions to verify behavior:

1. "Can I take a loan?"
2. "How much can I withdraw?"
3. "I want to increase my contribution"
4. "What should I do next?"
5. "How does a rollover work?"

All should receive confident, helpful responses with next steps.

## 🛠️ Customization

### Modify System Prompt

Edit `services/retirementAgent.ts` → `buildSystemPrompt()` to change AI behavior.

### Adjust UI Styling

Edit `components/RetirementAssistant.tsx` to customize the visual design.

### Change Voice Settings

Modify speech synthesis parameters in the `speakText()` function:

```tsx
utterance.rate = 0.9;  // Speech rate (0.1 - 10)
utterance.pitch = 1.0; // Pitch (0 - 2)
utterance.volume = 1.0; // Volume (0 - 1)
```

## 🔒 Security Notes

⚠️ **Important**: This is a frontend-only PoC. In production:

- Never expose API keys in client-side code
- Use a backend proxy for OpenAI API calls
- Implement rate limiting and authentication
- Store API keys securely (environment variables, secrets management)

For this demo, the API key is stored in `.env` and accessed via `import.meta.env.VITE_OPENAI_API_KEY`.

## 📚 Related Files

- `SETUP_VOICE_AI.md` - Original backend setup guide
- `VOICE_AI_README.md` - Backend-based voice AI documentation
- `client/VoiceInput.tsx` - Alternative voice component (backend-based)

## ✅ Deliverables Checklist

- [x] React app structure
- [x] AI service (OpenAI integration)
- [x] Agentic prompt logic
- [x] Voice input (mic button)
- [x] Voice output (speech synthesis)
- [x] UI screen with conversation
- [x] Guidance step highlighting
- [x] Retirement assistant feel (not chatbot)

---

**Ready for stakeholder demos!** 🎉





