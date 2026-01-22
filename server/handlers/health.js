/**
 * Health check endpoint
 */
export const healthHandler = (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'agentic-ai-backend',
    version: '1.0.0',
  });
};





