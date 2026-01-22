# Client Components - Voice-First AI

## Usage Examples

### VoiceInput Component

```tsx
import { VoiceInput } from './VoiceInput';

function App() {
  return (
    <VoiceInput
      apiUrl="http://localhost:3001"
      userContext={{
        planType: '401(k)',
        accountBalance: 50000,
        age: 35,
      }}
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

### useAI Hook

```tsx
import { useAI } from './useAI';

function MyComponent() {
  const { 
    sendMessage, 
    isLoading, 
    currentResponse, 
    nextQuestion,
    conversationHistory,
    clearHistory 
  } = useAI({
    apiUrl: 'http://localhost:3001',
    onResponse: (response) => console.log(response),
    onError: (error) => console.error(error),
  });

  return (
    <div>
      <button 
        onClick={() => sendMessage("Can I take a loan?")}
        disabled={isLoading}
      >
        Ask AI
      </button>
      
      {isLoading && <p>Thinking...</p>}
      
      {currentResponse && (
        <div>
          <p>{currentResponse}</p>
          {nextQuestion && <p className="italic">{nextQuestion}</p>}
        </div>
      )}
      
      <button onClick={clearHistory}>Clear History</button>
    </div>
  );
}
```

## Browser Support

- Chrome/Edge: Full support
- Safari: Full support
- Firefox: Limited (no speech recognition)

## Requirements

- HTTPS or localhost for speech recognition
- Microphone permissions
- Modern browser with Web Speech API support





