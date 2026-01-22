/**
 * LLM API Service
 * Abstraction layer for LLM providers (OpenAI, Gemini, etc.)
 * 
 * INTEGRATION: Use this service to call LLM with consistent interface
 */

import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../prompt";

/**
 * LLM API Service
 * Abstraction layer for LLM providers (OpenAI, Gemini, etc.)
 */

// Determine which provider to use (defaults to OpenAI if both are set)
const LLM_PROVIDER = process.env.LLM_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "openai");

// Initialize OpenAI client
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
}) : null;

// Initialize Gemini client
const gemini = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
}) : null;

const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash-exp";
const TEMPERATURE = parseFloat(process.env.LLM_TEMPERATURE || "0.2");

interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface LLMResponse {
  intent: string;
  response: string;
  next_step: string;
}

interface LLMRequest {
  message: string;
  history?: LLMMessage[];
  userContext?: Record<string, any> & {
    jsonMode?: boolean; // If false, return plain text instead of JSON
  };
}

/**
 * Call LLM with system prompt
 * 
 * @param request - LLM request with message and history
 * @returns Structured LLM response with intent, response, and next_step
 */
export async function callLLM(request: LLMRequest): Promise<LLMResponse> {
  const { message, history = [], userContext = {} } = request;

  try {
    const useJsonMode = request.userContext?.jsonMode !== false;
    let responseContent: string;

    // Use Gemini if configured, otherwise fall back to OpenAI
    if (LLM_PROVIDER === "gemini" && gemini) {
      responseContent = await callGeminiAPI(message, history, useJsonMode);
    } else if (openai) {
      responseContent = await callOpenAIAPI(message, history, useJsonMode);
    } else {
      throw new Error("No LLM provider configured. Please set OPENAI_API_KEY or GEMINI_API_KEY");
    }

    if (!responseContent) {
      throw new Error("No response from LLM");
    }

    // Parse response based on mode
    if (useJsonMode) {
      // JSON mode - parse structured response
      let parsedResponse: LLMResponse;
      try {
        // Remove any markdown code blocks if present (safety check)
        responseContent = responseContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        parsedResponse = JSON.parse(responseContent);
      } catch (parseError) {
        console.error("JSON parse error:", parseError, "Response:", responseContent);
        
        // Fallback: try to extract JSON from response
        const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0]);
        } else {
          // Last resort fallback
          return generateFallbackResponse(message);
        }
      }

      // Validate response structure
      if (!parsedResponse.intent || !parsedResponse.response || !parsedResponse.next_step) {
        console.warn("Invalid response structure:", parsedResponse);
        return generateFallbackResponse(message);
      }

      // Ensure response never refuses (safety check)
      parsedResponse.response = ensureNoRefusal(parsedResponse.response, message);

      return parsedResponse;
    } else {
      // Plain text mode - return simple response
      const cleanResponse = ensureNoRefusal(responseContent, message);
      return {
        intent: 'GENERAL_QUESTION',
        response: cleanResponse,
        next_step: extractNextStep(cleanResponse),
      };
    }
  } catch (error) {
    console.error("LLM API error:", error);
    
    // ALWAYS return a response - never fail
    return generateFallbackResponse(message);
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
 * Extract next step from plain text response
 */
function extractNextStep(response: string): string {
  // Look for questions or next step indicators
  const questionMatch = response.match(/(?:What|How|When|Where|Which|Who).*?\?/i);
  if (questionMatch) {
    return questionMatch[0];
  }
  
  // Look for "next" indicators
  if (response.toLowerCase().includes('next')) {
    const nextMatch = response.match(/[^.]*next[^.]*\./i);
    if (nextMatch) {
      return nextMatch[0].trim();
    }
  }
  
  return "What would you like to know next?";
}

/**
 * Generate fallback response when API fails
 * Always provides guidance - never fails silently
 */
function generateFallbackResponse(userMessage: string): LLMResponse {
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
      intent: 'LOAN',
      response: "For example, in a typical 401(k) plan, you can borrow up to 50% of your vested balance, with a maximum of $50,000 based on IRS rules. You'll typically repay it over 5 years with interest that goes back into your account.",
      next_step: "What's your current account balance? I'll help you understand your specific loan options.",
    };
  }
  
  if (intent === 'WITHDRAWAL') {
    return {
      intent: 'WITHDRAWAL',
      response: "For example, in a typical 401(k) plan, you can start penalty-free withdrawals at age 59½. For Traditional plans, you'll pay income tax. For Roth plans, withdrawals are typically tax-free.",
      next_step: "How old are you currently? I'll guide you through your specific withdrawal options.",
    };
  }
  
  if (intent === 'CONTRIBUTION_CHANGE') {
    return {
      intent: 'CONTRIBUTION_CHANGE',
      response: "For example, in most 401(k) plans, you can change your contribution percentage anytime. Many people start with 6% to capture the full employer match, then gradually increase over time.",
      next_step: "What percentage are you currently contributing? I'll help you understand the impact of changing it.",
    };
  }
  
  if (intent === 'ENROLLMENT') {
    return {
      intent: 'ENROLLMENT',
      response: "I'll guide you through enrollment step by step. For example, in a typical 401(k) plan, you'll choose your contribution amount, select your investment strategy, and review your choices.",
      next_step: "Let's start with your contribution amount. What percentage would you like to contribute?",
    };
  }
  
  // Default fallback
  return {
    intent: 'GENERAL_QUESTION',
    response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions.",
    next_step: "What specific information would you like to know?",
  };
}

/**
 * Call OpenAI API
 */
async function callOpenAIAPI(
  message: string,
  history: LLMMessage[],
  useJsonMode: boolean
): Promise<string> {
  if (!openai) {
    throw new Error("OpenAI client not initialized");
  }

  // Build conversation messages
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map(msg => ({
      role: msg.role,
      content: msg.content,
    })),
    { role: "user", content: message.trim() }
  ];

  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages,
    temperature: TEMPERATURE,
    max_tokens: 300, // Keep concise for voice
    ...(useJsonMode && { response_format: { type: "json_object" } }),
  });

  return completion.choices[0].message.content || "";
}

/**
 * Call Gemini API
 */
async function callGeminiAPI(
  message: string,
  history: LLMMessage[],
  useJsonMode: boolean
): Promise<string> {
  if (!gemini) {
    throw new Error("Gemini client not initialized");
  }

  // Build conversation history for Gemini
  const geminiHistory = history.slice(-6).map(msg => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{ text: msg.content }]
  }));

  // Create chat with system instruction
  const chat = gemini.chats.create({
    model: GEMINI_MODEL,
    config: {
      systemInstruction: SYSTEM_PROMPT + (useJsonMode ? "\n\nCRITICAL: You MUST respond with valid JSON only in this format: {\"intent\": \"...\", \"response\": \"...\", \"next_step\": \"...\"}. No markdown, no code blocks, just pure JSON." : ""),
      temperature: TEMPERATURE,
      maxOutputTokens: 300,
    },
    history: geminiHistory
  });

  // Send message and get response
  const result = await chat.sendMessage({ message: message.trim() });
  let responseText = result.text?.trim() || "";

  // If JSON mode is required, try to parse and validate
  if (useJsonMode && responseText) {
    // Remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to extract JSON if response contains other text
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      responseText = jsonMatch[0];
    }
  }

  return responseText;
}

/**
 * Stream LLM response (for future use)
 */
export async function* streamLLM(request: LLMRequest): AsyncGenerator<string, void, unknown> {
  // Future implementation for streaming responses
  const response = await callLLM(request);
  yield JSON.stringify(response);
}





