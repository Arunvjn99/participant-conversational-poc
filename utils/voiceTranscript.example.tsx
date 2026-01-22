/**
 * Example: Using onVoiceTranscript with Voice Input
 */

import React, { useState, useEffect, useRef } from 'react';
import { onVoiceTranscript } from './voiceTranscript';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function VoiceInputExample() {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        
        // Handle voice transcript - sends to AI and speaks response
        onVoiceTranscript(transcript, chatHistory, setChatHistory);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [chatHistory]);

  const startListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  return (
    <div>
      <button onClick={isListening ? stopListening : startListening}>
        {isListening ? 'Stop Listening' : 'Start Voice Input'}
      </button>

      <div className="chat-history">
        {chatHistory.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.role === 'user' ? 'You' : 'AI'}:</strong>
            <p>{msg.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Minimal Example - Just the handler
 */
export function MinimalVoiceHandler() {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // When voice recognition gets transcript:
  const handleTranscript = (transcript: string) => {
    onVoiceTranscript(transcript, chatHistory, setChatHistory);
  };

  return null; // Your component JSX
}





