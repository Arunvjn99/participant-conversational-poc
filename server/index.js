/**
 * Agentic AI Backend Server
 * Production-grade voice-first participant portal API
 * 
 * Architecture:
 * - Single /chat endpoint for all interactions
 * - Agentic orchestrator with intent detection
 * - Assumption engine for standard 401(k) defaults
 * - Never refuses, always provides guidance
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { chatHandler } from './handlers/chat.js';
import { healthHandler } from './handlers/health.js';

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

// Routes
app.get('/health', healthHandler);
app.post('/chat', chatHandler);

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Agentic AI Server running on port ${PORT}`);
  console.log(`📡 CORS enabled for: ${CORS_ORIGIN}`);
  console.log(`🤖 OpenAI Model: ${process.env.OPENAI_MODEL || 'gpt-4o-mini'}`);
  
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  WARNING: OPENAI_API_KEY not set. API calls will fail.');
  }
});

export default app;





