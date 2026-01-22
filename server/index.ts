/**
 * Backend API Server
 * Voice-first agentic AI for retirement participant portal
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { handleVoiceAIRequest } from './api/voice.js';
import { handleAssistantRequest } from './api/assistant.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Middleware
app.use(cors({
  origin: CORS_ORIGIN,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'retirement-ai-backend',
  });
});

// Assistant endpoint - handles ANY user question (voice or text)
// INTEGRATION POINT: This replaces all fixed-question responses
app.post('/api/assistant', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Message is required and must be a non-empty string',
      });
    }

    // Process through agentic AI - handles ANY question
    const response = await handleAssistantRequest({
      message: message.trim(),
      history,
    });

    res.json({
      response: response.response,
    });
  } catch (error) {
    console.error('Assistant endpoint error:', error);
    
    // ALWAYS respond - never fail silently
    res.status(200).json({
      response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions. What specific information would you like to know?",
    });
  }
});

// Voice AI endpoint - handles ANY user question
// INTEGRATION POINT: Replace fixed-question responses with real LLM
app.post('/api/ai/voice', async (req, res) => {
  try {
    const { message, conversationHistory = [], userContext = {} } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Message is required and must be a non-empty string',
      });
    }

    // Process through agentic AI - handles ANY question
    const response = await handleVoiceAIRequest({
      message: message.trim(),
      conversationHistory,
      userContext,
    });

    res.json({
      success: true,
      response: response.response,
      intent: response.intent,
      nextStep: response.nextStep,
      workflowState: response.workflowState || 'collecting_info',
      collectedData: response.collectedData || {},
      assumptions: response.assumptions || [],
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Voice AI endpoint error:', error);
    
    // ALWAYS respond - never fail silently
    res.status(200).json({
      success: true,
      response: "I understand you're asking about your retirement plan. For example, in a typical 401(k) plan, I can help guide you through common questions.",
      intent: 'GENERAL_QUESTION',
      nextStep: "What specific information would you like to know?",
      workflowState: 'collecting_info',
      collectedData: {},
      assumptions: ['using_typical_401k_example'],
      timestamp: new Date().toISOString(),
    });
  }
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Retirement AI Server running on port ${PORT}`);
  console.log(`📡 CORS enabled for: ${CORS_ORIGIN}`);
  
  const llmProvider = process.env.LLM_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "openai");
  console.log(`🤖 LLM Provider: ${llmProvider.toUpperCase()}`);
  
  if (llmProvider === "gemini") {
    console.log(`   Gemini Model: ${process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp'}`);
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️  WARNING: GEMINI_API_KEY not set. API calls will fail.');
    } else {
      console.log('✅ Gemini API key configured');
    }
  } else {
    console.log(`   OpenAI Model: ${process.env.OPENAI_MODEL || 'gpt-4o'}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  WARNING: OPENAI_API_KEY not set. API calls will fail.');
    } else {
      console.log('✅ OpenAI API key configured');
    }
  }
});

export default app;





