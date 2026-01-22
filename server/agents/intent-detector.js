/**
 * Intent Detection
 * Identifies user intent from their message
 */

const INTENT_KEYWORDS = {
  loan: ['loan', 'borrow', 'borrowing', 'take out', 'get a loan', 'loan against'],
  withdrawal: ['withdraw', 'withdrawal', 'take out money', 'cash out', 'withdraw funds', 'get money'],
  enrollment: ['enroll', 'enrollment', 'sign up', 'join', 'start contributing', 'begin'],
  contribution: ['contribution', 'contribute', 'increase', 'decrease', 'change contribution', 'contribution rate', 'contribution amount'],
  general: ['what', 'how', 'explain', 'tell me', 'help', 'question', 'can i', 'should i'],
};

/**
 * Detect user intent from message
 */
export function detectIntent(message, conversationHistory = []) {
  const lowerMessage = message.toLowerCase().trim();
  
  // Check for specific intents first
  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    if (intent === 'general') continue; // Skip general, use as fallback
    
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        return intent;
      }
    }
  }
  
  // Check conversation history for context
  if (conversationHistory.length > 0) {
    const lastIntent = conversationHistory[conversationHistory.length - 1]?.intent;
    if (lastIntent && lastIntent !== 'general') {
      // Continue with same intent if context suggests it
      return lastIntent;
    }
  }
  
  // Default to general
  return 'general';
}





