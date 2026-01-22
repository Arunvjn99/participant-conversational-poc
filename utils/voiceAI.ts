/**
 * Voice AI Utility Functions
 * 
 * Helper functions for voice-first agentic AI integration
 */

import React from 'react';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface VoiceAIResponse {
  success: boolean;
  intent: string;
  response: string;
  next_step: string;  // From API (matches prompt format)
  timestamp: string;
}

/**
 * Send message to voice AI endpoint
 * 
 * INTEGRATION: Use this function to send voice/text input to the AI
 * and get structured responses with intent detection.
 * 
 * @param text - User's message (from voice or text input)
 * @param chatHistory - Previous conversation messages
 * @param speak - Function to speak the response (voice output)
 * @param setChatHistory - Function to update chat history
 * @returns Promise with AI response data
 */
export const sendMessage = async (
  text: string,
  chatHistory: ChatMessage[],
  speak: (text: string) => void,
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>
): Promise<VoiceAIResponse> => {
  try {
    const res = await fetch("/api/ai/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: chatHistory.map(msg => ({
          role: msg.role,
          content: msg.content,
        }))
      })
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    // Parse JSON response with error handling
    let data: VoiceAIResponse;
    try {
      data = await res.json();
    } catch (jsonError) {
      throw new Error(`Failed to parse JSON response: ${jsonError}`);
    }

    // Validate response structure
    if (!data.response || !data.intent || !data.next_step) {
      throw new Error("Invalid response format from API");
    }

    // Update chat history with user message and AI response
    setChatHistory(prev => [
      ...prev,
      { role: "user", content: text },
      { role: "assistant", content: data.response }
    ]);

    // Speak the response (voice output)
    speak(data.response);

    return data;
  } catch (error) {
    console.error("Voice AI error:", error);
    
    // Fallback response - never fail silently
    const fallbackResponse: VoiceAIResponse = {
      success: true,
      intent: "GENERAL_QUESTION",
      response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you. Could you repeat your question?",
      next_step: "What specific information would you like to know?",
      timestamp: new Date().toISOString(),
    };

    // Update chat history with fallback
    setChatHistory(prev => [
      ...prev,
      { role: "user", content: text },
      { role: "assistant", content: fallbackResponse.response }
    ]);

    // Speak fallback response
    speak(fallbackResponse.response);

    return fallbackResponse;
  }
};

/**
 * Speak text using Web Speech Synthesis API
 * 
 * @param text - Text to speak
 */
export const speak = (text: string): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9; // Slightly slower for clarity
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  utterance.lang = 'en-US';

  window.speechSynthesis.speak(utterance);
};





