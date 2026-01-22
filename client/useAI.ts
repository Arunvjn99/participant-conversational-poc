/**
 * React Hook for Agentic AI
 * Voice-first retirement guidance
 */

import { useState, useCallback } from 'react';

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIResponse {
  success: boolean;
  response: string;
  nextQuestion: string;
  assumptions: string[];
  timestamp: string;
}

interface UseAIOptions {
  apiUrl?: string;
  onResponse?: (response: string) => void;
  onError?: (error: Error) => void;
}

export function useAI(options: UseAIOptions = {}) {
  const { apiUrl = 'http://localhost:3001', onResponse, onError } = options;
  
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [currentResponse, setCurrentResponse] = useState<string>('');
  const [nextQuestion, setNextQuestion] = useState<string>('');
  const [assumptions, setAssumptions] = useState<string[]>([]);

  /**
   * Send message to AI
   */
  const sendMessage = useCallback(async (
    message: string,
    userContext: Record<string, any> = {}
  ) => {
    if (!message.trim()) {
      return;
    }

    setIsLoading(true);

    // Add user message to history
    const userMessage: ConversationMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setConversationHistory(prev => [...prev, userMessage]);

    try {
      const response = await fetch(`${apiUrl}/api/ai`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          conversationHistory: conversationHistory.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          userContext,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data: AIResponse = await response.json();

      // Add AI response to history
      const assistantMessage: ConversationMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setConversationHistory(prev => [...prev, assistantMessage]);
      setCurrentResponse(data.response);
      setNextQuestion(data.nextQuestion);
      setAssumptions(data.assumptions);

      if (onResponse) {
        onResponse(data.response);
      }

      return data;
    } catch (error) {
      console.error('AI request error:', error);
      
      // Fallback response - never fail silently
      const fallbackResponse = "I understand you're asking about your retirement plan. Based on standard 401(k) rules, I can help guide you through this. Could you repeat your question?";
      
      const assistantMessage: ConversationMessage = {
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date(),
      };

      setConversationHistory(prev => [...prev, assistantMessage]);
      setCurrentResponse(fallbackResponse);
      setNextQuestion("What would you like to know about your retirement plan?");
      setAssumptions(['standard_401k_plan']);

      if (onError) {
        onError(error as Error);
      }

      return {
        success: true,
        response: fallbackResponse,
        nextQuestion: "What would you like to know about your retirement plan?",
        assumptions: ['standard_401k_plan'],
        timestamp: new Date().toISOString(),
      };
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl, conversationHistory, onResponse, onError]);

  /**
   * Clear conversation history
   */
  const clearHistory = useCallback(() => {
    setConversationHistory([]);
    setCurrentResponse('');
    setNextQuestion('');
    setAssumptions([]);
  }, []);

  return {
    sendMessage,
    isLoading,
    conversationHistory,
    currentResponse,
    nextQuestion,
    assumptions,
    clearHistory,
  };
}





