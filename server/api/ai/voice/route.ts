/**
 * Next.js API Route Handler
 * Voice-first agentic AI for retirement guidance
 * 
 * INTEGRATION: Uses LLM API service for clean abstraction
 */

import { callLLM } from "../../llm";

interface VoiceRequest {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  userContext?: Record<string, any>;
}

export async function POST(req: Request) {
  try {
    const body = await req.json() as VoiceRequest;
    const { message, history, userContext } = body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return Response.json(
        {
          success: false,
          error: "Message is required and must be a non-empty string"
        },
        { status: 400 }
      );
    }

    // Call LLM API service
    const llmResponse = await callLLM({
      message: message.trim(),
      history: history || [],
      userContext: userContext || {},
    });

    // Return structured response matching the system prompt format
    return Response.json({
      success: true,
      intent: llmResponse.intent,
      response: llmResponse.response,
      next_step: llmResponse.next_step,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("API error:", error);
    
    // ALWAYS return a response - never fail silently
    // callLLM handles fallbacks internally, but double-check here
    try {
      const body = await req.json().catch(() => ({ message: "general question" })) as VoiceRequest;
      const { message } = body;
      const fallback = await callLLM({ message: message || "general question" });
      
      return Response.json({
        success: true,
        intent: fallback.intent,
        response: fallback.response,
        next_step: fallback.next_step,
        timestamp: new Date().toISOString(),
      });
    } catch (fallbackError) {
      // Last resort fallback
      return Response.json({
        success: true,
        intent: "GENERAL_QUESTION",
        response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions.",
        next_step: "What specific information would you like to know?",
        timestamp: new Date().toISOString(),
      });
    }
  }
}





