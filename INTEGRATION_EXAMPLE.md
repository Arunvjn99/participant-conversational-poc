# 🔌 Quick Integration Example

## Replace Fixed Questions with Real LLM

### Current Flow (Fixed Questions)

```typescript
// In CentralAiSearch.tsx or AiAssistantPanel.tsx
import { useAiAssistant } from '../hooks/useAiAssistant';

const { queryAssistant } = useAiAssistant();

// Voice input → calls queryAssistant → gets fixed response
recognitionRef.current.onresult = (event: any) => {
  const transcript = event.results[0][0].transcript;
  const result = await queryAssistant(transcript);
  // result.answer is from fixed knowledge base
};
```

### New Flow (Real LLM - Handles ANY Question)

**Step 1:** Update the import:

```typescript
// Change this:
import { useAiAssistant } from '../hooks/useAiAssistant';

// To this:
import { useAiAssistant } from '../hooks/useAiAssistantLLM';
```

**Step 2:** That's it! Everything else stays the same.

```typescript
// Same code, now uses real LLM
const { queryAssistant } = useAiAssistant();

recognitionRef.current.onresult = (event: any) => {
  const transcript = event.results[0][0].transcript;
  const result = await queryAssistant(transcript);
  // result.answer is now from real LLM - handles ANY question!
};
```

## Complete Example: CentralAiSearch Integration

```typescript
// In components/CentralAiSearch.tsx

// 1. Update import
import { useAiAssistant } from '../hooks/useAiAssistantLLM'; // Changed

export const CentralAiSearch: React.FC<CentralAiSearchProps> = ({ ... }) => {
  // 2. Use hook (same as before)
  const { queryAssistant } = useAiAssistant();

  // 3. Voice input handler (same as before)
  const handleVoiceInput = () => {
    if (!recognitionRef.current) return;
    
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  // 4. Speech recognition result (same as before)
  recognitionRef.current.onresult = async (event: any) => {
    const transcript = event.results[0][0].transcript;
    setQuery(transcript);
    setIsRecording(false);
    
    // 5. Call queryAssistant - NOW USES REAL LLM
    const result = await queryAssistant(transcript);
    
    // 6. Display result (same as before)
    // result.answer contains LLM response for ANY question
    console.log('AI Response:', result.answer);
    
    // 7. Optional: Speak the response
    const utterance = new SpeechSynthesisUtterance(result.answer);
    window.speechSynthesis.speak(utterance);
  };
};
```

## Complete Example: AiAssistantPanel Integration

```typescript
// In components/AiAssistantPanel.tsx

// 1. Update import
import { useAiAssistant } from '../hooks/useAiAssistantLLM'; // Changed

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({ ... }) => {
  const { queryAssistant } = useAiAssistant();

  // 2. Handle send (same as before)
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    // 3. Call queryAssistant - NOW USES REAL LLM
    const result = await queryAssistant(input);
    
    // 4. Display result (same as before)
    // result.answer contains LLM response for ANY question
    setConversations(prev => [...prev, {
      id: result.id,
      query: input,
      answer: result.answer,
      timestamp: result.timestamp,
    }]);
    
    setInput('');
  };

  // 5. Voice input (same as before)
  const handleVoiceInput = () => {
    // ... existing code ...
    recognitionRef.current.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
      
      // Automatically send after voice input
      setTimeout(() => handleSend(), 100);
    };
  };
};
```

## Backend API Endpoint

The backend endpoint `/api/ai/voice` is already set up in `server/index.ts`.

**Request:**
```json
POST /api/ai/voice
{
  "message": "Can I take a loan?",
  "conversationHistory": [],
  "userContext": {}
}
```

**Response:**
```json
{
  "success": true,
  "response": "Yes, most 401(k) plans allow loans. For example, in a typical plan...",
  "assumptions": ["using_typical_401k_example"],
  "timestamp": "2024-12-18T12:00:00.000Z"
}
```

## Test It

1. **Start backend:**
```bash
cd server
npm run dev
```

2. **Update import in your component:**
```typescript
import { useAiAssistant } from '../hooks/useAiAssistantLLM';
```

3. **Test with ANY question:**
- "Can I take a loan?"
- "What happens if I leave my job?"
- "Should I increase my contribution?"
- "Explain Roth vs Traditional"

**All questions get real LLM responses!** 🎉

---

**That's it!** Your existing UI works exactly the same, but now handles ANY question with real LLM guidance.





