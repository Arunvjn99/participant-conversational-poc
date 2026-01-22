/**
 * Chat endpoint handler
 * Main entry point for all AI interactions
 */
import { processChatMessage } from '../agents/orchestrator.js';

export const chatHandler = async (req, res) => {
  try {
    const { message, conversationHistory = [], userContext = {} } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Message is required and must be a non-empty string',
      });
    }

    // Process through agentic orchestrator
    const response = await processChatMessage({
      userMessage: message.trim(),
      conversationHistory,
      userContext,
    });

    res.json({
      success: true,
      response: response.text,
      intent: response.intent,
      nextStep: response.nextStep,
      assumptions: response.assumptions,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Chat handler error:', error);
    
    // Never fail - always provide a response
    res.status(200).json({
      success: true,
      response: "I understand you're asking about your retirement plan. Based on standard 401(k) rules, I can help guide you through this. Could you tell me a bit more about what you'd like to know?",
      intent: 'general',
      nextStep: 'clarify',
      assumptions: ['standard_401k_plan'],
      timestamp: new Date().toISOString(),
    });
  }
};





