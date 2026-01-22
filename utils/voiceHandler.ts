/**
 * Simple Voice Transcript Handler
 * 
 * INTEGRATION: Use this when voice input is transcribed
 * 
 * Usage in your component:
 * 
 * const [chatHistory, setChatHistory] = useState([]);
 * 
 * const onVoiceTranscript = (text: string) => {
 *   sendMessage(text, chatHistory, speak, setChatHistory);
 * };
 */

import { sendMessage, speak } from './voiceAI';
import React from 'react';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Create onVoiceTranscript handler
 * 
 * Returns a function that matches your pattern:
 * onVoiceTranscript = (text) => { sendMessage(text); }
 */
export const createVoiceHandler = (
  chatHistory: ChatMessage[],
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>
) => {
  return (text: string) => {
    sendMessage(text, chatHistory, speak, setChatHistory);
  };
};

/**
 * Direct usage - if you have chatHistory and setChatHistory in scope
 */
export const onVoiceTranscript = (
  text: string,
  chatHistory: ChatMessage[],
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>
) => {
  sendMessage(text, chatHistory, speak, setChatHistory);
};





