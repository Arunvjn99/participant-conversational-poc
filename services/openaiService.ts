/**
 * OpenAI GPT-4o Service
 * Frontend-only direct API integration
 */

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenAIResponse {
  response: string;
  nextQuestion?: string;
  assumptions?: string[];
}

/**
 * Call OpenAI GPT-4o API directly from frontend
 */
export async function callOpenAI(
  messages: Message[],
  apiKey: string
): Promise<OpenAIResponse> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || `OpenAI API error: ${response.status}`
      );
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content || '';

    // Parse response to extract next question and assumptions if structured
    // For now, return the full response
    return {
      response: assistantMessage,
      nextQuestion: undefined,
      assumptions: [],
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
}

/**
 * Get OpenAI API key from environment or localStorage
 */
export function getOpenAIKey(): string {
  // Check environment variable first (for Vite)
  const envKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (envKey) {
    return envKey;
  }

  // Fallback to localStorage (for user-entered keys)
  const storedKey = localStorage.getItem('openai_api_key');
  if (storedKey) {
    return storedKey;
  }

  // Return empty string instead of throwing - component will handle gracefully
  return '';
}





