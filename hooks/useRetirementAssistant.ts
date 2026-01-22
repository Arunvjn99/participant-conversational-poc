/**
 * React Hook for Voice-First Retirement Assistant
 * Backend API integration - handles ANY user question
 */

import { useState, useCallback } from 'react';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AssistantResponse {
  response: string;
  nextQuestion?: string;
  assumptions: string[];
}

interface UseRetirementAssistantOptions {
  onResponse?: (response: string) => void;
  onError?: (error: Error) => void;
}

export function useRetirementAssistant(
  options: UseRetirementAssistantOptions = {}
) {
  const { onResponse, onError } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<
    ConversationMessage[]
  >([]);
  const [currentResponse, setCurrentResponse] = useState<string>('');
  const [nextQuestion, setNextQuestion] = useState<string>('');
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  /**
   * Send message to retirement assistant
   */
  const sendMessage = useCallback(
    async (message: string) => {
      if (!message.trim()) {
        return;
      }

      setIsLoading(true);
      setError(null);

      // Add user message to history
      const userMessage: ConversationMessage = {
        role: 'user',
        content: message,
        timestamp: new Date(),
      };

      const updatedHistory = [...conversationHistory, userMessage];
      setConversationHistory(updatedHistory);

      try {
        // Call backend API - handles ANY question
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        const apiEndpoint = `${apiUrl}/api/assistant`;
        
        console.log('Calling API:', apiEndpoint);
        
        const response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message.trim(),
            history: conversationHistory.map((msg) => ({
              role: msg.role,
              content: msg.content,
            })),
          }),
        }).catch((fetchError) => {
          console.error('Fetch error:', fetchError);
          throw new Error(`Connection failed: Unable to reach server at ${apiUrl}. Make sure the backend server is running on port 3001.`);
        });

        if (!response.ok) {
          const errorText = await response.text().catch(() => 'Unknown error');
          console.error('API error response:', response.status, errorText);
          throw new Error(`API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const aiResponse = data.response || "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you. What specific information would you like to know?";

        // Extract next question from response
        const nextQ = extractNextQuestion(aiResponse);
        const assumptionsList = extractAssumptions(aiResponse);

        // Add assistant response to history
        const assistantMessage: ConversationMessage = {
          role: 'assistant',
          content: aiResponse,
          timestamp: new Date(),
        };

        setConversationHistory([...updatedHistory, assistantMessage]);
        setCurrentResponse(aiResponse);
        setNextQuestion(nextQ || '');
        setAssumptions(assumptionsList);

        if (onResponse) {
          onResponse(aiResponse);
        }

        return {
          response: aiResponse,
          nextQuestion: nextQ,
          assumptions: assumptionsList,
        };
      } catch (err) {
        console.error('Retirement assistant error:', err);
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Failed to get response from retirement assistant';

        setError(errorMessage);

        // Fallback response - never fail silently
        const fallbackResponse =
          "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions. What specific information would you like to know?";

        const assistantMessage: ConversationMessage = {
          role: 'assistant',
          content: fallbackResponse,
          timestamp: new Date(),
        };

        setConversationHistory([...updatedHistory, assistantMessage]);
        setCurrentResponse(fallbackResponse);
        setNextQuestion("What specific information would you like to know?");
        setAssumptions(['using_typical_401k_example']);

        if (onError) {
          onError(err as Error);
        }

        return {
          response: fallbackResponse,
          nextQuestion: "What specific information would you like to know?",
          assumptions: ['using_typical_401k_example'],
        };
      } finally {
        setIsLoading(false);
      }
    },
    [conversationHistory, onResponse, onError]
  );

  /**
   * Extract next question from AI response
   */
  function extractNextQuestion(response: string): string | undefined {
    const questionPatterns = [
      /(?:What|How|When|Where|Which|Who).*?\?/gi,
      /(?:Tell me|Let me know).*?\./gi,
    ];

    for (const pattern of questionPatterns) {
      const match = response.match(pattern);
      if (match && match.length > 0) {
        // Return the last question (most likely the next step)
        return match[match.length - 1].trim();
      }
    }

    // If no question found, check if response ends with a suggestion
    if (response.includes('What would you like to do next') || response.includes('What specific information')) {
      const match = response.match(/What.*?\?/i);
      if (match) {
        return match[0];
      }
    }

    return undefined;
  }

  /**
   * Extract assumptions from response
   */
  function extractAssumptions(response: string): string[] {
    const assumptions: string[] = [];
    const lowerResponse = response.toLowerCase();

    if (lowerResponse.includes('typical') || lowerResponse.includes('example') || lowerResponse.includes('standard')) {
      assumptions.push('using_typical_401k_example');
    }
    if (lowerResponse.includes('assum') || lowerResponse.includes('based on')) {
      assumptions.push('using_defaults');
    }
    if (lowerResponse.includes('50%') && lowerResponse.includes('match')) {
      assumptions.push('standard_employer_match');
    }
    if (lowerResponse.includes('$23,000') || lowerResponse.includes('2024')) {
      assumptions.push('2024_contribution_limit');
    }

    return assumptions;
  }

  /**
   * Clear conversation history
   */
  const clearHistory = useCallback(() => {
    setConversationHistory([]);
    setCurrentResponse('');
    setNextQuestion('');
    setAssumptions([]);
    setError(null);
  }, []);

  return {
    sendMessage,
    isLoading,
    conversationHistory,
    currentResponse,
    nextQuestion,
    assumptions,
    error,
    clearHistory,
  };
}





