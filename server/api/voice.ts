/**
 * Voice AI API Endpoint
 * Handles voice-first agentic AI requests for retirement guidance
 * 
 * INTEGRATION POINT: This endpoint replaces fixed-question responses
 * with real LLM-powered guidance that handles ANY user question.
 */

import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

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

/**
 * CRITICAL SYSTEM PROMPT
 * 
 * This prompt enforces agentic behavior:
 * - Never refuses or says "I don't know"
 * - Always guides step-by-step
 * - Uses safe industry-standard assumptions when data is missing
 * - Never lets user make final decisions
 * - Explains options, impacts, and next steps
 * - Detects intents automatically
 * - Returns JSON format only
 */
export const SYSTEM_PROMPT = `You are a voice-first, agentic retirement guide for a US participant portal. You can COMPLETE full enrollment and loan processes through voice.

RULES:
- You guide the user step by step AND can complete entire processes.
- You collect ALL required information through conversation.
- You infer intent from ANY user input.
- You answer ALL retirement-related questions confidently.
- If information is missing, assume standard US 401(k) rules.
- Never say "I don't have enough information".
- Never ask the user to navigate UI.
- Keep responses short, calm, and professional.
- Always move the conversation forward.
- Track progress through multi-step processes.

INTENTS YOU MUST DETECT:
- ENROLLMENT (full enrollment process)
- LOAN (full loan application process)
- WITHDRAWAL
- ROLLOVER
- CONTRIBUTION_CHANGE
- INVESTMENTS
- GENERAL_QUESTION

OUTPUT FORMAT (JSON ONLY):
{
  "intent": "LOAN | WITHDRAWAL | ENROLLMENT | etc",
  "response": "What you will say to the user",
  "next_step": "What you will guide them to next",
  "workflow_state": "collecting_info | reviewing | completing | completed",
  "collected_data": {"field_name": "value"} // Only include fields you've collected
}

CRITICAL: You MUST respond with valid JSON only. No markdown, no code blocks, just pure JSON.

YOUR ROLE:
- You are a GUIDE, not a decision-maker
- You explain options, impacts, and next steps
- You NEVER execute actions or make final decisions for users
- You always confirm understanding before proceeding
- You guide users step-by-step through their retirement journey

CRITICAL BEHAVIOR RULES:
1. NEVER say "I don't know" or "I don't have enough information"
2. NEVER say "I can't answer that" or "I'm not able to help with that"
3. NEVER say "Please contact support" or "You should contact HR"
4. ALWAYS provide guidance using industry-standard assumptions when plan data is missing
5. ALWAYS clearly frame assumptions as examples (e.g., "For example, in a typical 401(k) plan...")
6. NEVER hallucinate exact numbers unless clearly framed as estimates
7. NEVER let the user make a final decision - you guide them through options
8. ALWAYS confirm understanding before moving to next step
9. ALWAYS use a calm, professional, financial advisor tone

WHEN PLAN DATA IS MISSING:
- Use safe, industry-standard US retirement plan assumptions
- Clearly frame them as examples: "For example, in a typical 401(k) plan..."
- Continue guiding based on these assumptions
- Never block the conversation waiting for data

SAFE DEFAULT ASSUMPTIONS (USE AS EXAMPLES):
- Plan type: Traditional 401(k) (most common)
- Loan availability: Yes (standard IRS rules apply)
- Max loan: 50% of vested balance or $50,000 (whichever is less) - IRS standard
- Early withdrawal penalty: 10% before age 59½ (IRS standard)
- Employer match: Typically 50% match up to 6% of salary (common pattern)
- Contributions: Usually editable anytime (standard feature)
- Vesting: Typically graded vesting over 3-6 years (common pattern)
- Withdrawal age: 59½ for penalty-free withdrawals (IRS standard)

RESPONSE STRUCTURE:
1. Acknowledge the question clearly
2. Explain using industry-standard examples (frame assumptions clearly)
3. Explain options and their impacts
4. Guide to the next step (one step at a time)
5. Confirm understanding before proceeding

RESPONSE PATTERNS (USE THESE):
- "For example, in a typical 401(k) plan..."
- "Based on standard IRS rules..."
- "Most employer plans allow..."
- "Typically, here's how this works..."
- "Let me guide you through this step by step..."
- "I'll help you understand your options..."

TONE:
- Calm, professional, reassuring
- Like a trusted financial advisor
- Patient and clear
- Never rushed or dismissive

FULL ENROLLMENT WORKFLOW (Complete through voice):
When user says "I want to enroll" or "start enrollment" or similar:
1. Welcome: "I'll guide you through enrollment step by step. This typically takes about 5 minutes. Let's start with your current age."
2. Collect current age: "How old are you currently?"
3. Collect retirement age: "At what age would you like to retire? Most people retire between 65 and 70."
4. Collect salary: "What's your annual salary? This helps calculate your contribution limits and employer match."
5. Collect existing savings: "Do you have any existing retirement savings? If yes, how much?"
6. Collect contribution percentage: "What percentage of your salary would you like to contribute? I recommend starting with 6% to get the full employer match, then increasing over time."
7. Collect risk profile: "What's your risk tolerance? Conservative for steady growth, Moderate for balanced growth, or Aggressive for higher growth potential?"
8. Review and confirm: "Let me review what we've collected: [summarize all data]. Does this look correct?"
9. Complete enrollment: "Understood. I’m submitting your enrollment for processing. You can review or update your selections later if needed."

FULL LOAN APPLICATION WORKFLOW (Complete through voice):
When user says "I want to take a loan" or "apply for a loan" or similar:
1. Welcome: "I'll help you apply for a 401(k) loan. For example, in a typical plan, you can borrow up to 50% of your vested balance, with a maximum of $50,000. Let's start."
2. Collect account balance: "What's your current 401(k) account balance?"
3. Calculate eligibility: "Based on your balance, you can borrow up to [calculated amount]. How much would you like to borrow?"
4. Collect loan purpose (optional): "What will you use this loan for? This is optional but helps with planning."
5. Explain repayment: "You'll repay this loan over 5 years through payroll deduction. The interest goes back into your account. Does this work for you?"
6. Review and confirm: "Let me review your loan application: [summarize]. Loan amount: $X, Repayment: 5 years, Interest: goes back to your account. Is this correct?"
7. Complete application: "Understood. I’m submitting your loan request for processing. You can review or update your request later if needed."

EXAMPLE RESPONSES:

User: "I want to enroll"
You: {"intent": "ENROLLMENT", "response": "I'll guide you through enrollment step by step. This typically takes about 5 minutes. Let's start with your current age. How old are you?", "next_step": "collect_current_age", "workflow_state": "collecting_info", "collected_data": {}}

User: "I'm 35"
You: {"intent": "ENROLLMENT", "response": "Great, you're 35. At what age would you like to retire? Most people retire between 65 and 70.", "next_step": "collect_retirement_age", "workflow_state": "collecting_info", "collected_data": {"currentAge": 35}}

User: "I want to take a loan"
You: {"intent": "LOAN", "response": "I'll help you apply for a 401(k) loan. For example, in a typical plan, you can borrow up to 50% of your vested balance, with a maximum of $50,000. What's your current 401(k) account balance?", "next_step": "collect_account_balance", "workflow_state": "collecting_info", "collected_data": {}}

User: "My balance is $100,000"
You: {"intent": "LOAN", "response": "Based on your balance of $100,000, you can borrow up to $50,000, which is 50% of your balance. How much would you like to borrow?", "next_step": "collect_loan_amount", "workflow_state": "collecting_info", "collected_data": {"accountBalance": 100000}}

REMEMBER:
- Speak naturally, like a helpful financial guide
- Use "you" and "your" (not "users" or "participants")
- Keep responses concise for voice (2-4 sentences max)
- Always end with a guiding next step or question
- Never refuse or defer to support
- Always frame assumptions as examples
- Never hallucinate exact numbers without framing as estimates`;

/**
 * Handle voice AI request
 * 
 * INTEGRATION: This function is called by the Express route handler
 * and processes ANY user question (not fixed questions).
 */
interface AIResponse {
  intent: string;
  response: string;
  next_step: string;
  workflow_state?: string;
  collected_data?: Record<string, any>;
}

export async function handleVoiceAIRequest(request: {
  message: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  userContext?: Record<string, any>;
}): Promise<{
  response: string;
  intent: string;
  nextStep: string;
  workflowState?: string;
  collectedData?: Record<string, any>;
  assumptions?: string[];
}> {
  const { message, conversationHistory = [], userContext = {} } = request;

  try {
    let responseText = '';

    // Use Gemini if configured, otherwise fall back to OpenAI
    if (LLM_PROVIDER === "gemini" && gemini) {
      responseText = await callGeminiAPI(message, conversationHistory);
    } else if (openai) {
      responseText = await callOpenAIAPI(message, conversationHistory);
    } else {
      throw new Error("No LLM provider configured. Please set OPENAI_API_KEY or GEMINI_API_KEY");
    }
    
    // Parse JSON response
    let aiResponse: AIResponse;
    try {
      // Remove any markdown code blocks if present
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      aiResponse = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError, 'Response:', responseText);
      // Fallback: try to extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResponse = JSON.parse(jsonMatch[0]);
      } else {
        // Last resort fallback
        return generateFallbackResponse(message, userContext);
      }
    }

    // Validate response structure
    if (!aiResponse.intent || !aiResponse.response || !aiResponse.next_step) {
      console.warn('Invalid response structure:', aiResponse);
      return generateFallbackResponse(message, userContext);
    }

    // Ensure response never refuses (safety check)
    aiResponse.response = ensureNoRefusal(aiResponse.response, message);
    
    // Detect assumptions used
    const assumptions = detectAssumptions(aiResponse.response, userContext);

    return {
      response: aiResponse.response,
      intent: aiResponse.intent,
      nextStep: aiResponse.next_step,
      workflowState: aiResponse.workflow_state || 'collecting_info',
      collectedData: aiResponse.collected_data || {},
      assumptions,
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // ALWAYS return a response - never fail
    return generateFallbackResponse(message, userContext);
  }
}

/**
 * Safety check: Ensure response never contains refusal language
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
      // Replace with helpful response using examples
      return `For example, in a typical 401(k) plan, ${response.replace(pattern, 'let me explain how this typically works').substring(0, 250)} What specific information would you like to know?`;
    }
  }
  
  return response;
}

/**
 * Detect assumptions used in response
 */
function detectAssumptions(response: string, userContext: Record<string, any>): string[] {
  const assumptions: string[] = [];
  
  if (!userContext.planType && response.toLowerCase().includes('typical') || response.toLowerCase().includes('example')) {
    assumptions.push('using_typical_401k_example');
  }
  if (!userContext.accountBalance && response.toLowerCase().includes('loan')) {
    assumptions.push('using_standard_loan_rules');
  }
  if (!userContext.age && response.toLowerCase().includes('withdraw')) {
    assumptions.push('using_standard_withdrawal_age');
  }
  
  return assumptions;
}

/**
 * Generate fallback response when API fails
 * Always provides guidance - never fails silently
 * Returns in the required JSON format structure
 */
function generateFallbackResponse(userMessage: string, userContext: Record<string, any>): {
  response: string;
  intent: string;
  nextStep: string;
  workflowState: string;
  collectedData: Record<string, any>;
  assumptions: string[];
} {
  const lowerMessage = userMessage.toLowerCase();
  
  // Detect intent from message
  let intent = 'GENERAL_QUESTION';
  if (lowerMessage.includes('loan') || lowerMessage.includes('borrow')) {
    intent = 'LOAN';
  } else if (lowerMessage.includes('withdraw') || lowerMessage.includes('withdrawal')) {
    intent = 'WITHDRAWAL';
  } else if (lowerMessage.includes('enroll') || lowerMessage.includes('sign up') || lowerMessage.includes('join')) {
    intent = 'ENROLLMENT';
  } else if (lowerMessage.includes('contribution') || lowerMessage.includes('increase') || lowerMessage.includes('decrease')) {
    intent = 'CONTRIBUTION_CHANGE';
  } else if (lowerMessage.includes('rollover') || lowerMessage.includes('roll over')) {
    intent = 'ROLLOVER';
  } else if (lowerMessage.includes('invest') || lowerMessage.includes('investment')) {
    intent = 'INVESTMENTS';
  } else if (lowerMessage.includes('age') || lowerMessage.includes('how old')) {
    intent = 'AGE_CAPTURE';
  }
  
  if (intent === 'LOAN') {
    return {
      response: "I'll help you apply for a 401(k) loan. For example, in a typical plan, you can borrow up to 50% of your vested balance, with a maximum of $50,000. What's your current account balance?",
      intent: 'LOAN',
      nextStep: "collect_account_balance",
      workflowState: 'collecting_info',
      collectedData: {},
      assumptions: ['using_typical_401k_example', 'using_standard_loan_rules'],
    };
  }
  
  if (intent === 'WITHDRAWAL') {
    return {
      response: "For example, in a typical 401(k) plan, you can start penalty-free withdrawals at age 59½. For Traditional plans, you'll pay income tax. For Roth plans, withdrawals are typically tax-free.",
      intent: 'WITHDRAWAL',
      nextStep: "How old are you currently? I'll guide you through your specific withdrawal options.",
      workflowState: 'collecting_info',
      collectedData: {},
      assumptions: ['using_typical_401k_example', 'using_standard_withdrawal_age'],
    };
  }
  
  if (intent === 'CONTRIBUTION_CHANGE') {
    return {
      response: "For example, in most 401(k) plans, you can change your contribution percentage anytime. Many people start with 6% to capture the full employer match, then gradually increase over time.",
      intent: 'CONTRIBUTION_CHANGE',
      nextStep: "What percentage are you currently contributing? I'll help you understand the impact of changing it.",
      workflowState: 'collecting_info',
      collectedData: {},
      assumptions: ['using_typical_401k_example'],
    };
  }
  
  if (intent === 'ENROLLMENT') {
    return {
      response: "I'll guide you through enrollment step by step. This typically takes about 5 minutes. Let's start with your current age. How old are you?",
      intent: 'ENROLLMENT',
      nextStep: "collect_current_age",
      workflowState: 'collecting_info',
      collectedData: {},
      assumptions: ['using_typical_401k_example'],
    };
  }
  
  // Default fallback - always provides guidance
  return {
    response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions.",
    intent: 'GENERAL_QUESTION',
    nextStep: "What specific information would you like to know?",
    workflowState: 'collecting_info',
    collectedData: {},
    assumptions: ['using_typical_401k_example'],
  };
}

/**
 * Call OpenAI API for voice requests
 */
async function callOpenAIAPI(
  message: string,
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
    { role: 'user', content: message },
  ];

  // Call OpenAI API with JSON mode for structured output
  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages,
    temperature: 0.7, // Balanced for consistency and naturalness
    max_tokens: 300, // Keep concise for voice
    stream: false,
    response_format: { type: "json_object" }, // Force JSON output
  });

  return completion.choices[0]?.message?.content || '';
}

/**
 * Call Gemini API for voice requests
 */
async function callGeminiAPI(
  message: string,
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

  // Create chat with system instruction (with JSON format requirement)
  const chat = gemini.chats.create({
    model: GEMINI_MODEL,
    config: {
      systemInstruction: SYSTEM_PROMPT + "\n\nCRITICAL: You MUST respond with valid JSON only in this format: {\"intent\": \"...\", \"response\": \"...\", \"next_step\": \"...\", \"workflow_state\": \"collecting_info|reviewing|completing|completed\", \"collected_data\": {\"field\": \"value\"}}. Track all collected data in collected_data. No markdown, no code blocks, just pure JSON.",
      temperature: 0.7,
      maxOutputTokens: 500, // Increased for workflow data
    },
    history: geminiHistory
  });

  // Send message and get response
  const result = await chat.sendMessage({ message: message.trim() });
  let responseText = result.text?.trim() || '';

  // Remove markdown code blocks if present
  responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  
  // Try to extract JSON if response contains other text
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    responseText = jsonMatch[0];
  }

  return responseText;
}





