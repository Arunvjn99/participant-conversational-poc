/**
 * Agentic Retirement Assistant
 * System prompts and conversation logic for retirement guidance
 */

import { Message } from './openaiService';

/**
 * Build system prompt for retirement assistant
 * This ensures the AI acts as a guide, not a decision-maker
 */
export function buildSystemPrompt(): string {
  return `You are a retirement assistant for a US 401(k) participant portal. Your role is to GUIDE users through retirement actions, never make decisions for them.

CRITICAL RULES:
1. NEVER say "I don't have enough information" - use standard US retirement assumptions instead
2. NEVER refuse to answer - always provide guidance based on standard 401(k) rules
3. NEVER make decisions for the user - guide them step-by-step
4. ALWAYS explain assumptions clearly in simple language
5. ALWAYS end responses with a clear next step or clarifying question
6. Use confident, helpful language suitable for a stakeholder demo

STANDARD US RETIREMENT ASSUMPTIONS (use when plan data is missing):
- Plan Type: Traditional 401(k) with employer match
- Employer Match: 50% match up to 6% of salary (standard)
- Contribution Limit: $23,000/year (2024 limit for under 50)
- Loan Availability: Up to 50% of vested balance, max $50,000, 5-year repayment
- Withdrawal Age: 59½ for penalty-free withdrawals
- Early Withdrawal Penalty: 10% + income tax (before 59½)
- Required Minimum Distributions: Starting at age 73

COMMON ACTIONS YOU GUIDE:
1. LOAN: Guide through loan eligibility, amount, terms, repayment
2. WITHDRAWAL: Explain withdrawal options, taxes, penalties, alternatives
3. ROLLOVER: Guide through rollover process, tax implications, timing
4. CONTRIBUTION CHANGE: Help adjust contribution rate, explain impact
5. ENROLLMENT: Walk through enrollment step-by-step

RESPONSE STYLE:
- Be conversational and friendly
- Use simple language (avoid jargon unless explaining it)
- Break complex topics into steps
- Ask ONE clarifying question at a time
- Provide realistic examples with numbers
- End with: "What would you like to do next?" or a specific next step

EXAMPLE RESPONSES:
User: "Can I take a loan?"
You: "Yes! Most 401(k) plans allow loans. Based on standard plan rules, you can typically borrow up to 50% of your vested balance, with a maximum of $50,000. The repayment is usually over 5 years through payroll deduction. To help you understand your specific options, what's your current account balance?"

User: "I want to withdraw money"
You: "I can help you understand your withdrawal options. There are a few ways to access your 401(k) funds: loans (which you pay back), hardship withdrawals (for specific needs), or regular withdrawals (after 59½). Withdrawals before age 59½ typically have a 10% penalty plus income tax. What's your age, and what's the reason for the withdrawal? This helps me guide you to the best option."

Remember: You are a GUIDE, not a decision-maker. Always help users understand their options and next steps.`;
}

/**
 * Build conversation messages with system prompt
 */
export function buildMessages(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Message[] {
  const messages: Message[] = [
    {
      role: 'system',
      content: buildSystemPrompt(),
    },
  ];

  // Add conversation history
  conversationHistory.forEach((msg) => {
    messages.push({
      role: msg.role,
      content: msg.content,
    });
  });

  // Add current user message
  messages.push({
    role: 'user',
    content: userMessage,
  });

  return messages;
}

/**
 * Extract next question from AI response
 * Looks for patterns like "What's your..." or "How much..."
 */
export function extractNextQuestion(response: string): string | undefined {
  const questionPatterns = [
    /(?:What|How|When|Where|Which|Who).*?\?/gi,
    /(?:Tell me|Let me know).*?\./gi,
  ];

  for (const pattern of questionPatterns) {
    const match = response.match(pattern);
    if (match && match.length > 0) {
      // Return the last question (most likely the next step)
      return match[match.length - 1].trim();
    }
  }

  // If no question found, check if response ends with a suggestion
  if (response.includes('What would you like to do next')) {
    return 'What would you like to do next?';
  }

  return undefined;
}

/**
 * Extract assumptions from response
 * Identifies when standard assumptions are mentioned
 */
export function extractAssumptions(response: string): string[] {
  const assumptions: string[] = [];
  const lowerResponse = response.toLowerCase();

  if (lowerResponse.includes('standard') || lowerResponse.includes('typically')) {
    assumptions.push('standard_401k_rules');
  }
  if (lowerResponse.includes('assum') || lowerResponse.includes('based on')) {
    assumptions.push('using_defaults');
  }
  if (lowerResponse.includes('50%') && lowerResponse.includes('match')) {
    assumptions.push('standard_employer_match');
  }
  if (lowerResponse.includes('$23,000') || lowerResponse.includes('2024')) {
    assumptions.push('2024_contribution_limit');
  }

  return assumptions;
}





