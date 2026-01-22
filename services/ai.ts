/**
 * AI service for insights and explanations
 * LLM is only used for textual explanations; numbers come from deterministic APIs
 */

import { getAIInsights } from '../hooks/useApi';

export interface AIInsight {
  id: string;
  title: string;
  confidence: number;
  rationale: string;
  delta: Record<string, number>;
  impact: 'high' | 'medium' | 'low';
  explanation?: string;
}

export interface AIContext {
  userId: string;
  currentAge: number;
  retirementAge: number;
  salary: number;
  savings: number;
  contributionRate: number;
  riskProfile: string;
  currentBalance: number;
}

/**
 * Fetch AI insights (numbers from deterministic service, explanations from LLM)
 */
export const fetchAIInsights = async (context: AIContext): Promise<AIInsight[]> => {
  // In production, this would:
  // 1. Call deterministic service for numbers
  // 2. Call LLM service for textual explanations
  // 3. Combine results
  
  const response = await getAIInsights(context);
  const insights = response.data;

  // Simulate LLM explanation generation
  for (const insight of insights) {
    insight.explanation = await generateExplanation(insight, context);
  }

  return insights;
};

/**
 * Generate LLM explanation for an insight
 * In production, this calls your LLM API (OpenAI, Anthropic, etc.)
 */
const generateExplanation = async (insight: AIInsight, context: AIContext): Promise<string> => {
  // Mock LLM call
  // const response = await fetch('/api/llm/explain', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ insight, context }),
  // });
  // const { explanation } = await response.json();
  // return explanation;
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(
        `This recommendation is based on your current profile: age ${context.currentAge}, salary $${context.salary.toLocaleString()}, and current contribution rate of ${context.contributionRate}%. ` +
        `Our deterministic models project that implementing this action would increase your projected retirement balance by approximately $${insight.delta.balance?.toLocaleString() || 'significant amount'}. ` +
        `This projection accounts for compound growth over ${context.retirementAge - context.currentAge} years until retirement. ` +
        `The confidence score of ${insight.confidence}% reflects the reliability of our underlying financial models.`
      );
    }, 300);
  });
};

/**
 * Get detailed explanation for an insight
 */
export const getInsightExplanation = async (insightId: string, context: AIContext): Promise<string> => {
  const insights = await fetchAIInsights(context);
  const insight = insights.find(i => i.id === insightId);
  return insight?.explanation || 'Explanation not available';
};
