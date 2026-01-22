/**
 * Voice Transcript Handler
 * 
 * Handles voice input transcription and sends to voice AI
 */

import { sendMessage, speak } from './voiceAI';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Handle voice transcript
 * 
 * INTEGRATION: Call this when voice input is transcribed
 * 
 * @param text - Transcribed text from voice input
 * @param chatHistory - Current chat history state
 * @param setChatHistory - Function to update chat history
 */
export const onVoiceTranscript = async (
  text: string,
  chatHistory: ChatMessage[],
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>
): Promise<void> => {
  if (!text.trim()) {
    return;
  }

  try {
    // Send message to voice AI
    // This automatically:
    // - Sends to /api/ai/voice
    // - Updates chat history
    // - Speaks the response
    await sendMessage(text, chatHistory, speak, setChatHistory);
  } catch (error) {
    console.error('Voice transcript error:', error);
    // Error handling is done inside sendMessage with fallback
  }
};





