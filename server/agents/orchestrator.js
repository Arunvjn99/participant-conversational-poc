/**
 * Agentic Orchestrator
 * Single agent that handles all AI logic:
 * - Intent detection
 * - Assumption engine
 * - Safety guardrails
 * - Step-by-step guidance
 * - Follow-up prompting
 */

import { detectIntent } from './intent-detector.js';
import { getAssumptions } from './assumption-engine.js';
import { callLLM } from '../services/llm.js';

/**
 * Process a chat message through the agentic system
 */
export async function processChatMessage({ userMessage, conversationHistory, userContext }) {
  // Step 1: Detect intent
  const intent = detectIntent(userMessage, conversationHistory);
  
  // Step 2: Generate assumptions based on missing data
  const assumptions = getAssumptions(intent, userContext);
  
  // Step 3: Build context for LLM
  const context = {
    intent,
    assumptions,
    userContext,
    conversationHistory: conversationHistory.slice(-5), // Last 5 messages
  };
  
  // Step 4: Call LLM with system prompt
  const llmResponse = await callLLM({
    userMessage,
    context,
    conversationHistory,
  });
  
  // Step 5: Determine next step
  const nextStep = determineNextStep(intent, llmResponse, conversationHistory);
  
  return {
    text: llmResponse,
    intent,
    nextStep,
    assumptions: Object.keys(assumptions),
  };
}

/**
 * Determine what the AI should do next
 */
function determineNextStep(intent, response, conversationHistory) {
  // If this is the first message, guide to next step
  if (conversationHistory.length === 0) {
    return 'guide';
  }
  
  // If asking about specific actions (loan, withdrawal, etc.)
  if (['loan', 'withdrawal', 'enrollment', 'contribution'].includes(intent)) {
    return 'action_guidance';
  }
  
  // If asking general questions
  if (intent === 'general') {
    return 'continue_conversation';
  }
  
  // Default: continue guiding
  return 'guide';
}





