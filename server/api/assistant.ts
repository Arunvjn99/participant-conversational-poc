/**
 * Assistant API Handler
 * POST /api/assistant
 * 
 * Handles ALL user questions (voice or text) with real LLM
 * Replaces fixed-question responses with agentic AI
 */

import { callLLM } from './llm';

export async function handleAssistantRequest(request: {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<{
  response: string;
}> {
  const { message, history = [] } = request;

  try {
    // Call LLM service - handles ANY question
    // Use plain text mode (not JSON) for /api/assistant
    const llmResponse = await callLLM({
      message: message.trim(),
      history: history.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      userContext: { jsonMode: false }, // Plain text response
    });

    return {
      response: llmResponse.response,
    };
  } catch (error) {
    console.error('Assistant API error:', error);
    
    // ALWAYS return a response - never fail
    return {
      response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions. What specific information would you like to know?",
    };
  }
}





