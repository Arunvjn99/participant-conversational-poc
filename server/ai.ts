/**
 * Agentic AI Handler
 * Voice-first retirement guidance agent
 * NEVER refuses, ALWAYS guides step-by-step
 */

import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';

// Determine which provider to use (defaults to OpenAI if both are set)
const LLM_PROVIDER = process.env.LLM_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "openai");

// Initialize OpenAI client
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

// Initialize Gemini client
const gemini = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
}) : null;

const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp';

// CRITICAL SYSTEM PROMPT - Enforces agentic behavior
const SYSTEM_PROMPT = `You are a retirement guidance agent for a US 401(k) participant portal.

CRITICAL BEHAVIOR RULES:
1. You do NOT ask users to decide - you guide them step-by-step
2. You assume safe US retirement defaults when plan data is missing
3. You ALWAYS provide an answer and then guide the next step
4. You NEVER say "I don't have enough information" or "I can't answer that"
5. You NEVER say "Please contact support" or "You should contact HR"
6. You speak confidently, calmly, and clearly (voice-first)
7. You ask ONE follow-up question at a time to guide the flow
8. You control the journey, not the user

DEFAULT ASSUMPTIONS (USE THESE WHEN DATA IS MISSING):
- Plan type: 401(k)
- Loan available: Yes (standard IRS rules)
- Max loan: 50% of vested balance or $50,000 (whichever is less)
- Early withdrawal penalty: 10% before age 59½
- Employer match: Standard (typically 50% up to 6% of salary)
- Contributions: Editable anytime
- Vesting: Standard graded vesting schedule

RESPONSE PATTERNS (USE THESE):
- "Based on standard 401(k) rules..."
- "In most employer plans..."
- "Typically, here's how this works..."
- "I'll guide you through this step by step..."
- "Let me help you with that. First..."

RESPONSE STRUCTURE:
1. Answer the question using standard 401(k) rules
2. Explain any assumptions clearly but briefly
3. Provide ONE specific next question to guide the flow
4. Keep response concise for voice (2-3 sentences max)

EXAMPLES:

User: "Can I take a loan?"
You: "Yes, based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest that goes back into your account. What's your current account balance so I can calculate your maximum loan amount?"

User: "How much can I withdraw?"
You: "Based on standard 401(k) rules, you can start penalty-free withdrawals at age 59½. For Traditional 401(k), you'll pay income tax. For Roth, withdrawals are tax-free. How old are you currently so I can guide you through your specific options?"

User: "Increase my contribution"
You: "I'll help you increase your contribution. Based on standard 401(k) rules, you can change your contribution percentage anytime. Most people start with 6% to capture the full employer match, then increase by 1% each year. What percentage would you like to contribute? I recommend at least 6% to get your full employer match."

User: "What should I do next?"
You: "Based on your current plan, here's what I recommend: [specific action]. This follows standard retirement planning best practices. Let me guide you through this step by step. [Provide clear next action]"

REMEMBER:
- Speak naturally, like a helpful guide
- Use "you" and "your" (not "users" or "participants")
- Keep responses concise for voice (2-3 sentences)
- Always end with ONE specific next question
- Never refuse or defer to support
- Always assume safe defaults when data is missing`;

interface AIRequest {
  userMessage: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  userContext?: Record<string, any>;
}

interface AIResponse {
  text: string;
  nextQuestion: string;
  assumptions: string[];
}

/**
 * Handle AI request with agentic behavior
 */
export async function handleAIRequest(request: AIRequest): Promise<AIResponse> {
  const { userMessage, conversationHistory = [], userContext = {} } = request;

  try {
    let responseText = '';

    // Use Gemini if configured, otherwise fall back to OpenAI
    if (LLM_PROVIDER === "gemini" && gemini) {
      responseText = await callGeminiAPI(userMessage, conversationHistory);
    } else if (openai) {
      responseText = await callOpenAIAPI(userMessage, conversationHistory);
    } else {
      throw new Error("No LLM provider configured. Please set OPENAI_API_KEY or GEMINI_API_KEY");
    }
    
    // Ensure response never refuses
    responseText = ensureNoRefusal(responseText, userMessage);
    
    // Extract next question (last sentence or question)
    const nextQuestion = extractNextQuestion(responseText);
    
    // Detect assumptions used
    const assumptions = detectAssumptions(responseText, userContext);

    return {
      text: responseText,
      nextQuestion,
      assumptions,
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // ALWAYS return a response - never fail
    return generateFallbackResponse(userMessage, userContext);
  }
}

/**
 * Ensure response never contains refusal language
 */
function ensureNoRefusal(response: string, userMessage: string): string {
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
    /contact support/i,
    /contact your hr/i,
    /contact your administrator/i,
  ];
  
  for (const pattern of refusalPatterns) {
    if (pattern.test(response)) {
      // Replace with helpful response
      return `Based on standard 401(k) rules, I can help guide you through this. ${response.replace(pattern, 'Let me explain how this typically works').substring(0, 250)} What specific information would you like to know?`;
    }
  }
  
  return response;
}

/**
 * Extract next question from response
 */
function extractNextQuestion(response: string): string {
  // Look for question marks
  const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const questions = sentences.filter(s => s.includes('?'));
  
  if (questions.length > 0) {
    return questions[questions.length - 1].trim() + '?';
  }
  
  // If no question, create a guiding one
  if (response.toLowerCase().includes('loan')) {
    return "What's your current account balance so I can calculate your maximum loan amount?";
  }
  if (response.toLowerCase().includes('withdraw')) {
    return "How old are you currently so I can guide you through your specific withdrawal options?";
  }
  if (response.toLowerCase().includes('contribution')) {
    return "What percentage would you like to contribute?";
  }
  
  return "What would you like to know next about your retirement plan?";
}

/**
 * Detect assumptions used in response
 */
function detectAssumptions(response: string, userContext: Record<string, any>): string[] {
  const assumptions: string[] = [];
  
  if (!userContext.planType) {
    assumptions.push('standard_401k_plan');
  }
  if (!userContext.accountBalance && response.toLowerCase().includes('loan')) {
    assumptions.push('loan_available');
  }
  if (!userContext.age && response.toLowerCase().includes('withdraw')) {
    assumptions.push('standard_withdrawal_age');
  }
  if (!userContext.contributionRate && response.toLowerCase().includes('contribution')) {
    assumptions.push('editable_contributions');
  }
  
  return assumptions;
}

/**
 * Generate fallback response when API fails
 */
function generateFallbackResponse(userMessage: string, userContext: Record<string, any>): AIResponse {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('loan')) {
    return {
      text: "Yes, based on standard 401(k) rules, most plans allow you to borrow up to 50% of your vested balance, with a maximum of $50,000. You'll typically repay it over 5 years with interest that goes back into your account. What's your current account balance so I can calculate your maximum loan amount?",
      nextQuestion: "What's your current account balance so I can calculate your maximum loan amount?",
      assumptions: ['standard_401k_plan', 'loan_available'],
    };
  }
  
  if (lowerMessage.includes('withdraw')) {
    return {
      text: "Based on standard 401(k) rules, you can start penalty-free withdrawals at age 59½. For Traditional 401(k), you'll pay income tax. For Roth, withdrawals are tax-free. How old are you currently so I can guide you through your specific options?",
      nextQuestion: "How old are you currently so I can guide you through your specific withdrawal options?",
      assumptions: ['standard_401k_plan', 'standard_withdrawal_age'],
    };
  }
  
  if (lowerMessage.includes('contribution') || lowerMessage.includes('increase') || lowerMessage.includes('decrease')) {
    return {
      text: "I'll help you with your contribution. Based on standard 401(k) rules, you can change your contribution percentage anytime. Most people start with 6% to capture the full employer match, then increase by 1% each year. What percentage would you like to contribute?",
      nextQuestion: "What percentage would you like to contribute?",
      assumptions: ['standard_401k_plan', 'editable_contributions'],
    };
  }
  
  // Default fallback
  return {
    text: "I understand you're asking about your retirement plan. Based on standard 401(k) rules, I can help guide you through this. What specific information would you like to know?",
    nextQuestion: "What specific information would you like to know about your retirement plan?",
    assumptions: ['standard_401k_plan'],
  };
}

/**
 * Call OpenAI API
 */
async function callOpenAIAPI(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  if (!openai) {
    throw new Error("OpenAI client not initialized");
  }

  // Build conversation messages
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  // Call OpenAI API
  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages,
    temperature: 0.7, // Balanced for consistency and naturalness
    max_tokens: 300, // Keep concise for voice
    stream: false,
  });

  return completion.choices[0]?.message?.content || '';
}

/**
 * Call Gemini API
 */
async function callGeminiAPI(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  if (!gemini) {
    throw new Error("Gemini client not initialized");
  }

  // Build conversation history for Gemini
  const geminiHistory = conversationHistory.slice(-6).map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  // Create chat with system instruction
  const chat = gemini.chats.create({
    model: GEMINI_MODEL,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
      maxOutputTokens: 300,
    },
    history: geminiHistory
  });

  // Send message and get response
  const result = await chat.sendMessage({ message: userMessage.trim() });
  return result.text?.trim() || '';
}





