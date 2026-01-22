/**
 * AI Assistant Hook - LLM-Powered
 * 
 * INTEGRATION POINT: Replace useAiAssistant.ts queryAssistant with this
 * 
 * This hook connects your existing voice UI to the real LLM backend.
 * It handles ANY user question (not fixed questions).
 * 
 * USAGE:
 * Replace the import in your components:
 * - OLD: import { useAiAssistant } from '../hooks/useAiAssistant';
 * - NEW: import { useAiAssistant } from '../hooks/useAiAssistantLLM';
 * 
 * The interface is identical, so no component changes needed.
 */

import React from 'react';

export interface AIQueryResult {
  id: string;
  answer: string;
  confidence: number;
  provenance: 'deterministic' | 'llm' | 'hybrid';
  numbers?: Record<string, number>;
  timestamp: Date;
}

export interface AISuggestion {
  text: string;
  category?: string;
}

// API endpoint - matches your Next.js backend
// For Next.js App Router: /api/ai/voice
// For Express: http://localhost:3001/api/ai/voice
const API_URL = import.meta.env.VITE_API_URL || '/api/ai/voice';

/**
 * Send voice text to LLM API
 * 
 * INTEGRATION: This replaces the mock queryAssistant function
 * and handles ANY user question through the real LLM.
 */
interface LLMResponse {
  response: string;
  intent: string;
  nextStep: string;
  assumptions?: string[];
}

async function queryLLM(
  query: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [],
  userContext: Record<string, any> = {}
): Promise<LLMResponse> {
  try {
    // Handle both Next.js routes (/api/ai/voice) and Express (http://localhost:3001/api/ai/voice)
    const url = API_URL.startsWith('http') ? `${API_URL}/api/ai/voice` : API_URL;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: query,
        history: conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        userContext,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return {
      response: data.response || "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you.",
      intent: data.intent || 'GENERAL_QUESTION',
      nextStep: data.nextStep || "What specific information would you like to know?",
      assumptions: data.assumptions || [],
    };
  } catch (error) {
    console.error('LLM API error:', error);
    
    // Fallback - always provides guidance
    return {
      response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions.",
      intent: 'GENERAL_QUESTION',
      nextStep: "Could you repeat your question?",
      assumptions: ['using_typical_401k_example'],
    };
  }
}

/**
 * Get search suggestions (kept for compatibility)
 */
const getMockSuggestions = (query: string): string[] => {
  const popularQuestions = [
    'What is a Roth 401(k)?',
    'How much should I contribute?',
    'What are my investment options?',
    'What is employer match?',
    'Can I take a loan?',
    'When can I withdraw?',
  ];

  if (!query.trim()) {
    return popularQuestions.slice(0, 4);
  }

  const lowerQuery = query.toLowerCase();
  const keywords = lowerQuery.split(' ').filter(word => word.length > 2);
  const matched = popularQuestions.filter(q => 
    keywords.some(keyword => q.toLowerCase().includes(keyword))
  );

  return matched.length > 0 ? matched.slice(0, 4) : popularQuestions.slice(0, 4);
};

export const useAiAssistant = () => {
  // Conversation history for context
  const conversationHistoryRef = React.useRef<Array<{ role: 'user' | 'assistant'; content: string }>>([]);

  /**
   * Get search suggestions
   * INTEGRATION: Same interface as original
   */
  const getSuggestions = async (query: string): Promise<string[]> => {
    return getMockSuggestions(query);
  };

  /**
   * Query the AI assistant - NOW USES REAL LLM
   * 
   * INTEGRATION: This replaces the mock function and handles ANY question.
   * The interface is identical, so your existing components work without changes.
   */
  const queryAssistant = async (query: string): Promise<AIQueryResult> => {
    // Add user message to conversation history
    conversationHistoryRef.current.push({
      role: 'user',
      content: query,
    });

    // Get user context from your app state (customize as needed)
    const userContext = {
      // Add your user context here, e.g.:
      // planType: userState.selectedPlanId,
      // accountBalance: userState.currentBalance,
      // age: userState.profile.currentAge,
    };

    // Call real LLM API - handles ANY question
    const llmResponse = await queryLLM(
      query,
      conversationHistoryRef.current.slice(-5), // Last 5 messages for context
      userContext
    );

    // Add AI response to conversation history
    conversationHistoryRef.current.push({
      role: 'assistant',
      content: llmResponse.response,
    });

    // Return in same format as original hook
    // Note: answer contains the response text, intent and nextStep are available in llmResponse
    return {
      id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      answer: llmResponse.response, // The spoken response
      confidence: 0.9, // High confidence for LLM responses
      provenance: 'llm',
      timestamp: new Date(),
      // Store intent and nextStep for potential use
      intent: llmResponse.intent,
      nextStep: llmResponse.nextStep,
    } as AIQueryResult & { intent?: string; nextStep?: string };
  };

  /**
   * Get extended explanation
   * INTEGRATION: Same interface as original
   */
  const explainAnswer = async (answerId: string): Promise<string> => {
    // For now, return the answer itself
    // Can be enhanced to provide more detailed explanations
    const lastAnswer = conversationHistoryRef.current
      .filter(msg => msg.role === 'assistant')
      .pop()?.content || '';
    
    return lastAnswer || "I can provide more details. What would you like to know more about?";
  };

  return {
    getSuggestions,
    queryAssistant,
    explainAnswer,
  };
};





