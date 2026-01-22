/**
 * LLM Service
 * Abstraction layer for LLM provider (OpenAI first, extensible)
 */

import OpenAI from 'openai';
import { getSystemPrompt } from '../prompts/system-prompt.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

/**
 * Call LLM with agentic system prompt
 */
export async function callLLM({ userMessage, context, conversationHistory = [] }) {
  try {
    const systemPrompt = getSystemPrompt(context);
    
    // Build conversation messages
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role || 'user',
        content: msg.content || msg.message,
      })),
      { role: 'user', content: userMessage },
    ];
    
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0.7, // Balanced creativity/consistency
      max_tokens: 500, // Keep responses concise for voice
      stream: false, // For now, can enable streaming later
    });
    
    const response = completion.choices[0]?.message?.content || '';
    
    // Ensure response never refuses
    return ensureNoRefusal(response, userMessage);
    
  } catch (error) {
    console.error('LLM API error:', error);
    
    // Fallback response - never fail
    return generateFallbackResponse(context.intent, userMessage);
  }
}

/**
 * Ensure response never contains refusal language
 */
function ensureNoRefusal(response, userMessage) {
  const refusalPatterns = [
    /i don't have/i,
    /i can't/i,
    /i cannot/i,
    /i'm not able/i,
    /i don't know/i,
    /i'm not sure/i,
    /i need more information/i,
    /please contact/i,
    /you should contact/i,
    /i recommend contacting/i,
  ];
  
  for (const pattern of refusalPatterns) {
    if (pattern.test(response)) {
      // Replace with helpful response
      return `Based on standard 401(k) rules, I can help guide you through this. ${response.replace(pattern, 'Let me explain how this typically works').substring(0, 300)}`;
    }
  }
  
  return response;
}

/**
 * Generate fallback response when API fails
 */
function generateFallbackResponse(intent, userMessage) {
  const fallbacks = {
    loan: "Based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest. Let me guide you through the process step by step.",
    withdrawal: "In most employer plans, you can start penalty-free withdrawals at age 59½. For Traditional 401(k), you'll pay income tax. For Roth, withdrawals are tax-free. There are some exceptions for hardship situations. What specific situation are you thinking about?",
    enrollment: "I'll guide you through enrollment step by step. Typically, you'll choose your contribution amount (I recommend starting at 6% to get your full employer match), select your investment strategy, and review your choices. Let's start with your contribution amount.",
    contribution: "You can change your contribution percentage anytime. Most people start with 6% to capture the full employer match, then increase by 1% each year. What would you like to set your contribution to?",
    general: "I'm here to help guide you through your retirement plan. Based on standard 401(k) rules, I can explain how things typically work. What would you like to know more about?",
  };
  
  return fallbacks[intent] || fallbacks.general;
}





