/**
 * Example Usage of Voice AI sendMessage Function
 * 
 * This shows how to integrate the voice AI into your components
 */

import React, { useState } from 'react';
import { sendMessage, speak } from './voiceAI';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function VoiceAIChatExample() {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    const text = input.trim();
    setInput('');

    try {
      // Send message to voice AI
      const data = await sendMessage(
        text,
        chatHistory,
        speak, // Voice output function
        setChatHistory // Update chat history
      );

      // data contains:
      // - data.intent: Detected intent (LOAN, WITHDRAWAL, etc.)
      // - data.response: AI response text
      // - data.nextStep: Next step guidance
      console.log('Intent:', data.intent);
      console.log('Response:', data.response);
      console.log('Next Step:', data.nextStep);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="chat-history">
        {chatHistory.map((msg, idx) => (
          <div key={idx} className={msg.role}>
            <strong>{msg.role === 'user' ? 'You' : 'AI'}:</strong>
            <p>{msg.content}</p>
          </div>
        ))}
      </div>

      <div className="input-area">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about your retirement plan..."
          disabled={isLoading}
        />
        <button onClick={handleSend} disabled={isLoading}>
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
}

/**
 * Minimal Example - Just the sendMessage call
 */
export function MinimalExample() {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  const handleVoiceInput = async (transcript: string) => {
    // When voice input is received, send to AI
    const data = await sendMessage(
      transcript,
      chatHistory,
      speak,
      setChatHistory
    );

    // Response is automatically spoken and added to history
    // You can also access intent and nextStep if needed
    console.log('Detected intent:', data.intent);
  };

  return null; // Your component JSX
}





