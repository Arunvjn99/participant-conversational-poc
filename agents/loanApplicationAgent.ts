/**
 * Loan Application Agent
 * 
 * A deterministic, state-driven loan application flow for Voice Assistant.
 * This is NOT a free chat - it follows a strict workflow with state transitions.
 * 
 * Rules:
 * - Fixed loan application workflow with no step skipping
 * - Deterministic state transitions
 * - No AI libraries - pure business logic
 * - Validates input at each step
 * - Rejects financial advice requests
 * - Redirects unrelated questions politely
 * - No financial advice provided - only processes applications
 */

/**
 * Loan Step Union Type
 * Defines all possible steps in the loan application workflow
 */
export type LoanStep =
  | 'START'
  | 'ELIGIBILITY'
  | 'RULES'
  | 'AMOUNT'
  | 'PURPOSE'
  | 'TERM'
  | 'REVIEW'
  | 'CONFIRMED';

/**
 * Loan State Interface
 * Tracks the current state and collected data throughout the loan application process
 */
export interface LoanState {
  /** Current step in the loan application workflow */
  step: LoanStep;
  
  /** User's vested balance (used to calculate max loan) */
  vestedBalance: number;
  
  /** Maximum loan amount (50% of vested balance or $50,000, whichever is less) */
  maxLoan: number;
  
  /** Whether user is eligible for a loan */
  isEligible?: boolean;
  
  /** Requested loan amount */
  loanAmount?: number;
  
  /** Loan purpose (optional, no validation) */
  loanPurpose?: string;
  
  /** Repayment term in years (1-5 years) */
  repaymentTerm?: number;
  
  /** Collected data for review */
  collectedData: {
    loanAmount?: number;
    loanPurpose?: string;
    repaymentTerm?: number;
  };
}

/**
 * Loan Response
 * Returned by getLoanResponse function
 */
export interface LoanResponse {
  /** Next state after processing user input */
  nextState: LoanState;
  
  /** Message to speak/display to the user */
  message: string;
  
  /** Whether the loan application is complete */
  isComplete: boolean;
}

/**
 * Create Initial Loan State
 * Returns the starting state for a new loan application session
 * 
 * Default values:
 * - vestedBalance: $80,000
 * - maxLoan: min(vestedBalance * 0.5, 50000) = min(40000, 50000) = $40,000
 */
export function createInitialLoanState(): LoanState {
  const vestedBalance = 80000;
  const maxLoan = Math.min(vestedBalance * 0.5, 50000); // 50% of vested or $50k max
  
  return {
    step: 'START',
    vestedBalance,
    maxLoan,
    collectedData: {},
  };
}

/**
 * Get Loan Response
 * 
 * Processes user input based on current state and returns next state + message.
 * This is a deterministic state machine - no AI, pure business logic.
 * 
 * @param state - Current loan application state
 * @param userInput - User's voice/text input
 * @returns LoanResponse with next state and message
 */
export function getLoanResponse(
  state: LoanState,
  userInput: string
): LoanResponse {
  const input = userInput.trim().toLowerCase();
  
  // Guardrail: Check for financial advice requests
  if (isFinancialAdviceRequest(input)) {
    return {
      nextState: state,
      message: "I can help you apply for a loan, but I cannot provide financial advice. Would you like to continue with your loan application?",
      isComplete: false,
    };
  }
  
  // Guardrail: Handle unrelated questions politely
  if (isUnrelatedQuestion(input, state.step)) {
    return {
      nextState: state,
      message: getUnrelatedQuestionResponse(state.step),
      isComplete: false,
    };
  }
  
  // Process based on current step
  switch (state.step) {
    case 'START':
      return handleStartStep(state, input);
    
    case 'ELIGIBILITY':
      return handleEligibilityStep(state, input);
    
    case 'RULES':
      return handleRulesStep(state, input);
    
    case 'AMOUNT':
      return handleAmountStep(state, input);
    
    case 'PURPOSE':
      return handlePurposeStep(state, input);
    
    case 'TERM':
      return handleTermStep(state, input);
    
    case 'REVIEW':
      return handleReviewStep(state, input);
    
    case 'CONFIRMED':
      return {
        nextState: state,
        message: "Your loan application has been submitted successfully. You'll receive a confirmation email within 1-2 business days. Thank you for using our loan service!",
        isComplete: true,
      };
    
    default:
      return {
        nextState: state,
        message: "I'm not sure what you mean. Let's start over. Would you like to apply for a 401(k) loan?",
        isComplete: false,
      };
  }
}

/**
 * Handle START Step
 * Confirms user wants to apply for a loan
 */
function handleStartStep(state: LoanState, input: string): LoanResponse {
  // Check for positive confirmation
  if (matchesPattern(input, ['yes', 'yeah', 'yep', 'sure', 'okay', 'ok', 'apply', 'loan', 'want', 'need', 'please'])) {
    return {
      nextState: {
        ...state,
        step: 'ELIGIBILITY',
      },
      message: "Great! Let's start your loan application. First, I need to confirm your eligibility. Are you currently enrolled in the 401(k) plan and have a vested balance?",
      isComplete: false,
    };
  }
  
  // Check for negative response
  if (matchesPattern(input, ['no', 'nope', 'not', "don't", "can't", "cannot"])) {
    return {
      nextState: state,
      message: "No problem. If you change your mind, just say 'I want to apply for a loan' to get started.",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "I need to know if you'd like to apply for a loan. Please say 'yes' to continue or 'no' to cancel.",
    isComplete: false,
  };
}

/**
 * Handle ELIGIBILITY Step
 * Confirms user eligibility for a loan
 */
function handleEligibilityStep(state: LoanState, input: string): LoanResponse {
  // Accept any positive response
  if (matchesPattern(input, ['yes', 'yeah', 'yep', 'sure', 'okay', 'ok', 'eligible', 'enrolled', 'correct', 'right', 'have', 'do'])) {
    return {
      nextState: {
        ...state,
        step: 'RULES',
        isEligible: true,
      },
      message: "Perfect! You're eligible. Let me explain the loan rules. You can borrow up to 50% of your vested balance, with a maximum of $50,000. Based on your account, you can borrow up to $" + state.maxLoan.toLocaleString() + ". The repayment is typically over 1 to 5 years through payroll deduction. Interest goes back into your account. Does this sound good?",
      isComplete: false,
    };
  }
  
  // Negative response - provide guidance
  if (matchesPattern(input, ['no', 'nope', 'not', "don't", "can't", "cannot"])) {
    return {
      nextState: state,
      message: "To be eligible for a loan, you need to be enrolled in the 401(k) plan and have a vested balance. Please confirm you meet these requirements by saying 'yes'.",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please confirm your eligibility. Say 'yes' if you're enrolled in the 401(k) plan and have a vested balance.",
    isComplete: false,
  };
}

/**
 * Handle RULES Step
 * Explains loan rules and confirms understanding
 */
function handleRulesStep(state: LoanState, input: string): LoanResponse {
  // Accept any positive response to proceed
  if (matchesPattern(input, ['yes', 'yeah', 'yep', 'sure', 'okay', 'ok', 'good', 'fine', 'understood', 'got it', 'continue', 'proceed', 'next'])) {
    return {
      nextState: {
        ...state,
        step: 'AMOUNT',
      },
      message: "Great! How much would you like to borrow? You can request any amount up to $" + state.maxLoan.toLocaleString() + ".",
      isComplete: false,
    };
  }
  
  // Check if user wants to go back or cancel
  if (matchesPattern(input, ['no', 'cancel', 'stop', 'back', 'change'])) {
    return {
      nextState: {
        ...state,
        step: 'START',
      },
      message: "No problem. Would you like to start over or cancel your loan application?",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please confirm you understand the loan rules. Say 'yes' to continue with your application, or 'no' to go back.",
    isComplete: false,
  };
}

/**
 * Parse Loan Amount Helper
 * 
 * Normalizes user input by stripping all non-numeric characters except decimal points,
 * then converts to a number. This handles various input formats like:
 * - "5000" → 5000
 * - "$10,000" → 10000
 * - "10000$" → 10000
 * - "  7500  " → 7500
 * 
 * Why normalization is required:
 * - Users may include currency symbols ($) in different positions
 * - Users may include commas for thousands separators
 * - Users may include whitespace
 * - Voice recognition may add extra characters
 * - We need consistent numeric validation regardless of formatting
 * 
 * @param input - Raw user input string
 * @returns Parsed number or null if parsing fails
 */
function parseLoanAmount(input: string): number | null {
  if (!input || typeof input !== 'string') {
    return null;
  }
  
  // Strip all non-numeric characters except decimal points
  // This handles: "$10,000" → "10000", "10000$" → "10000", "  5000  " → "5000"
  const cleaned = input.replace(/[^\d.]/g, '');
  
  // If no digits found, return null
  if (cleaned.length === 0) {
    return null;
  }
  
  // Convert to number
  const amount = parseFloat(cleaned);
  
  // Return null if parsing fails or results in NaN
  if (isNaN(amount) || !isFinite(amount)) {
    return null;
  }
  
  return amount;
}

/**
 * Handle AMOUNT Step
 * Validates requested loan amount
 * 
 * Uses parseLoanAmount() to normalize input before validation.
 * This ensures consistent parsing regardless of currency formatting.
 */
function handleAmountStep(state: LoanState, input: string): LoanResponse {
  // Check for "maximum" or "max" first (before parsing)
  if (matchesPattern(input, ['max', 'maximum', 'full', 'all'])) {
    return {
      nextState: {
        ...state,
        step: 'PURPOSE',
        loanAmount: state.maxLoan,
        collectedData: {
          ...state.collectedData,
          loanAmount: state.maxLoan,
        },
      },
      message: `Perfect! You're requesting the maximum loan amount of $${state.maxLoan.toLocaleString()}. What will you use this loan for? This is optional, but helps with planning.`,
      isComplete: false,
    };
  }
  
  // Parse loan amount using normalized helper function
  // This handles all formats: "5000", "$10,000", "10000$", "  7500  "
  const amount = parseLoanAmount(input);
  
  // Reject null values (parsing failed or invalid input)
  if (amount === null) {
    return {
      nextState: state,
      message: "I didn't understand that amount. Please tell me how much you'd like to borrow. You can request any amount from $1,000 up to $" + state.maxLoan.toLocaleString() + ". For example, say '$10,000' or 'ten thousand dollars'.",
      isComplete: false,
    };
  }
  
  // Validate minimum loan amount ($1,000)
  if (amount < 1000) {
    return {
      nextState: state,
      message: "The minimum loan amount is $1,000. Please request an amount between $1,000 and $" + state.maxLoan.toLocaleString() + ".",
      isComplete: false,
    };
  }
  
  // Validate maximum loan amount (state.maxLoan)
  if (amount > state.maxLoan) {
    return {
      nextState: state,
      message: `I'm sorry, but the maximum loan amount is $${state.maxLoan.toLocaleString()}. Please request an amount up to $${state.maxLoan.toLocaleString()}.`,
      isComplete: false,
    };
  }
  
  // Valid amount - advance to PURPOSE step
  return {
    nextState: {
      ...state,
      step: 'PURPOSE',
      loanAmount: amount,
      collectedData: {
        ...state.collectedData,
        loanAmount: amount,
      },
    },
    message: `Perfect! You're requesting a loan of $${amount.toLocaleString()}. What will you use this loan for? This is optional, but helps with planning.`,
    isComplete: false,
  };
}

/**
 * Handle PURPOSE Step
 * Captures loan purpose (no validation - accepts any input)
 */
function handlePurposeStep(state: LoanState, input: string): LoanResponse {
  // Accept any input as purpose (no validation required)
  // Even if user says "skip" or "none", we'll proceed
  const purpose = input.trim() || 'Not specified';
  
  return {
    nextState: {
      ...state,
      step: 'TERM',
      loanPurpose: purpose,
      collectedData: {
        ...state.collectedData,
        loanPurpose: purpose,
      },
    },
    message: "Thank you. Now, how many years would you like to repay this loan? You can choose between 1 and 5 years. Most people choose 5 years for lower monthly payments.",
    isComplete: false,
  };
}

/**
 * Handle TERM Step
 * Validates repayment term (1-5 years)
 */
function handleTermStep(state: LoanState, input: string): LoanResponse {
  // Try to extract number of years
  const yearMatch = input.match(/(\d+)\s*(?:year|yr|y)/i);
  if (yearMatch) {
    const years = parseInt(yearMatch[1]);
    if (years >= 1 && years <= 5) {
      return {
        nextState: {
          ...state,
          step: 'REVIEW',
          repaymentTerm: years,
          collectedData: {
            ...state.collectedData,
            repaymentTerm: years,
          },
        },
        message: `Perfect! You've chosen a ${years}-year repayment term. Let me review your loan application with you.`,
        isComplete: false,
      };
    }
  }
  
  // Try to extract just a number (assume years)
  const numberMatch = input.match(/(\d+)/);
  if (numberMatch) {
    const years = parseInt(numberMatch[1]);
    if (years >= 1 && years <= 5) {
      return {
        nextState: {
          ...state,
          step: 'REVIEW',
          repaymentTerm: years,
          collectedData: {
            ...state.collectedData,
            repaymentTerm: years,
          },
        },
        message: `Perfect! You've chosen a ${years}-year repayment term. Let me review your loan application with you.`,
        isComplete: false,
      };
    }
  }
  
  // Check for common year phrases
  if (matchesPattern(input, ['one', '1'])) {
    return {
      nextState: {
        ...state,
        step: 'REVIEW',
        repaymentTerm: 1,
        collectedData: {
          ...state.collectedData,
          repaymentTerm: 1,
        },
      },
      message: "Perfect! You've chosen a 1-year repayment term. Let me review your loan application with you.",
      isComplete: false,
    };
  }
  
  if (matchesPattern(input, ['five', '5', 'maximum', 'max', 'longest'])) {
    return {
      nextState: {
        ...state,
        step: 'REVIEW',
        repaymentTerm: 5,
        collectedData: {
          ...state.collectedData,
          repaymentTerm: 5,
        },
      },
      message: "Perfect! You've chosen a 5-year repayment term. Let me review your loan application with you.",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please choose a repayment term between 1 and 5 years. For example, say '3 years' or '5 years'. Most people choose 5 years for lower monthly payments.",
    isComplete: false,
  };
}

/**
 * Handle REVIEW Step
 * Summarizes loan details and asks for confirmation
 */
function handleReviewStep(state: LoanState, input: string): LoanResponse {
  // Build summary message
  const summary = buildLoanSummary(state);
  
  // Check for confirmation
  if (matchesPattern(input, ['yes', 'yeah', 'yep', 'correct', 'right', 'confirm', 'proceed', 'submit', 'finish', 'complete', 'okay', 'ok'])) {
    return {
      nextState: {
        ...state,
        step: 'CONFIRMED',
      },
      message: "Perfect! Your loan application has been submitted successfully. You'll receive a confirmation email within 1-2 business days with next steps. Thank you for using our loan service!",
      isComplete: true,
    };
  }
  
  // Check for changes
  if (matchesPattern(input, ['no', 'change', 'modify', 'edit', 'different', 'wrong', 'back'])) {
    return {
      nextState: {
        ...state,
        step: 'START',
        collectedData: {},
        loanAmount: undefined,
        loanPurpose: undefined,
        repaymentTerm: undefined,
      },
      message: "No problem! Let's start over. Would you like to apply for a 401(k) loan?",
      isComplete: false,
    };
  }
  
  // Show summary and ask for confirmation
  return {
    nextState: state,
    message: `${summary} Does this look correct? Say 'yes' to submit your application or 'no' to start over.`,
    isComplete: false,
  };
}

/**
 * Build Loan Summary
 * Creates a summary message of all collected loan data
 */
function buildLoanSummary(state: LoanState): string {
  const parts: string[] = [];
  
  parts.push("Here's a summary of your loan application:");
  
  if (state.collectedData.loanAmount !== undefined) {
    parts.push(`Loan amount: $${state.collectedData.loanAmount.toLocaleString()}`);
  }
  
  if (state.collectedData.loanPurpose) {
    parts.push(`Purpose: ${state.collectedData.loanPurpose}`);
  }
  
  if (state.collectedData.repaymentTerm !== undefined) {
    parts.push(`Repayment term: ${state.collectedData.repaymentTerm} ${state.collectedData.repaymentTerm === 1 ? 'year' : 'years'}`);
  }
  
  return parts.join(' ');
}

/**
 * Check if input is a financial advice request
 * Returns true if the input seems to be asking for financial advice
 */
function isFinancialAdviceRequest(input: string): boolean {
  const advicePatterns = [
    /should i (take|get|borrow|apply)/i,
    /is it (good|bad|wise|smart|better)/i,
    /what (should|would|do you recommend|do you suggest)/i,
    /(recommend|suggest|advice|advise|opinion)/i,
    /(better|best|worst) (option|choice|decision)/i,
    /(good idea|bad idea|wise|smart)/i,
  ];
  
  return advicePatterns.some(pattern => pattern.test(input));
}

/**
 * Check if input is an unrelated question
 * Returns true if the input seems unrelated to the current loan application step
 */
function isUnrelatedQuestion(input: string, currentStep: LoanStep): boolean {
  // Common unrelated question patterns
  const unrelatedPatterns = [
    /^what (is|are|can|do|does|will|would|should|how)/i,
    /^how (do|does|can|will|would|should|much|many|long)/i,
    /^tell me (about|more)/i,
    /^explain/i,
    /^help (me|with)/i,
    /^can you (tell|explain|help|show)/i,
    /^i (want|need|would like) to (know|learn|understand|see)/i,
  ];
  
  // Allow questions that are relevant to loan application
  const loanKeywords = [
    'loan', 'borrow', 'amount', 'term', 'repay', 'repayment',
    'purpose', 'eligibility', 'eligible', 'vested', 'balance',
    'apply', 'application', 'confirm', 'review', 'submit',
  ];
  
  // Check if it matches unrelated patterns
  const isUnrelatedPattern = unrelatedPatterns.some(pattern => pattern.test(input));
  
  // But allow if it contains loan keywords
  const hasLoanKeyword = loanKeywords.some(keyword => input.includes(keyword));
  
  return isUnrelatedPattern && !hasLoanKeyword;
}

/**
 * Get response for unrelated questions
 * Provides polite redirection back to loan application flow
 */
function getUnrelatedQuestionResponse(currentStep: LoanStep): string {
  const stepMessages: Record<LoanStep, string> = {
    'START': "I'm here to help you apply for a 401(k) loan. Would you like to start your loan application?",
    'ELIGIBILITY': "Let's focus on your loan application. Are you currently enrolled in the 401(k) plan and have a vested balance?",
    'RULES': "Let's continue with your loan application. Does the loan information sound good?",
    'AMOUNT': "Let's continue with your loan application. How much would you like to borrow?",
    'PURPOSE': "Let's continue with your loan application. What will you use this loan for?",
    'TERM': "Let's continue with your loan application. How many years would you like to repay this loan?",
    'REVIEW': "Let's finish your loan application. Does the summary look correct?",
    'CONFIRMED': "Your loan application is complete. Is there anything else you'd like to know?",
  };
  
  return stepMessages[currentStep] || "Let's continue with your loan application.";
}

/**
 * Matches Pattern Helper
 * Checks if input matches any of the given patterns (case-insensitive)
 */
function matchesPattern(input: string, patterns: string[]): boolean {
  return patterns.some(pattern => 
    input.includes(pattern.toLowerCase())
  );
}
