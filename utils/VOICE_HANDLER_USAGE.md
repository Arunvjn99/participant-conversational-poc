# Voice Handler Usage

## Simple Pattern

```typescript
import { onVoiceTranscript } from './utils/voiceHandler';
import { useState } from 'react';

function YourComponent() {
  const [chatHistory, setChatHistory] = useState([]);

  // Simple handler - matches your pattern
  const onVoiceTranscript = (text: string) => {
    sendMessage(text, chatHistory, speak, setChatHistory);
  };

  // Use with voice recognition
  recognitionRef.current.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    onVoiceTranscript(transcript);
  };
}
```

## Using the Helper

```typescript
import { createVoiceHandler } from './utils/voiceHandler';

function YourComponent() {
  const [chatHistory, setChatHistory] = useState([]);
  
  // Create handler function
  const onVoiceTranscript = createVoiceHandler(chatHistory, setChatHistory);

  // Use it
  recognitionRef.current.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    onVoiceTranscript(transcript);
  };
}
```

## Direct Import Pattern

```typescript
import { sendMessage, speak } from './utils/voiceAI';

const [chatHistory, setChatHistory] = useState([]);

const onVoiceTranscript = (text: string) => {
  sendMessage(text, chatHistory, speak, setChatHistory);
};
```

All patterns work the same way - they send the transcript to `/api/ai/voice`, update chat history, and speak the response automatically.





