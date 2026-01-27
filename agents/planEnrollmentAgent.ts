/**
 * Plan Enrollment Agent
 * 
 * A deterministic, state-driven enrollment flow for Voice Assistant.
 * This is NOT a free chat - it follows a strict workflow with state transitions.
 * 
 * Rules:
 * - Fixed enrollment workflow with no step skipping
 * - Deterministic state transitions
 * - No AI libraries - pure business logic
 * - Validates input at each step
 * - Rejects unrelated questions politely
 */

/**
 * Enrollment Step Union Type
 * Defines all possible steps in the enrollment workflow
 */
export type EnrollmentStep =
  | 'START'
  | 'ELIGIBILITY'
  | 'PLAN_SELECTION'
  | 'CONTRIBUTION'
  | 'INVESTMENT'
  | 'MANUAL_RISK'
  | 'MANUAL_FUNDS'
  | 'MANUAL_ALLOCATION'
  | 'REVIEW'
  | 'CONFIRMED';

/** Risk comfort for manual investment flow */
export type ManualRiskLevel = 'conservative' | 'moderate' | 'growth' | 'aggressive';

/**
 * Investment Strategy Options
 */
export type InvestmentStrategy = 'DEFAULT' | 'MANUAL' | 'ADVISOR';

/**
 * Enrollment State Interface
 * Tracks the current state and collected data throughout the enrollment process
 */
export interface EnrollmentState {
  /** Current step in the enrollment workflow */
  step: EnrollmentStep;
  
  /** Whether this is a first-time enrollment or updating existing plan */
  isFirstTime?: boolean;
  
  /** Eligibility status (mocked as eligible) */
  isEligible?: boolean;
  
  /** Selected plan type (defaults to 401(k)) */
  planType?: '401(k)' | 'Roth 401(k)';
  
  /** Contribution percentage (0-100) */
  contributionPercentage?: number;
  
  /** Contribution amount in dollars (alternative to percentage) */
  contributionAmount?: number;
  
  /** Investment strategy selection */
  investmentStrategy?: InvestmentStrategy;
  
  /** Manual flow: risk comfort (MANUAL_RISK) */
  manualRiskLevel?: ManualRiskLevel;
  /** Manual flow: selected fund ids (MANUAL_FUNDS → MANUAL_ALLOCATION) */
  manualSelectedFundIds?: string[];
  /** Manual flow: allocation % by fund id (MANUAL_ALLOCATION), must sum to 100 */
  manualAllocations?: Record<string, number>;
  
  /** Collected data for review */
  collectedData: {
    isFirstTime?: boolean;
    planType?: string;
    contributionPercentage?: number;
    contributionAmount?: number;
    investmentStrategy?: string;
    manualRiskLevel?: string;
    manualFundNames?: string[];
    manualAllocations?: Record<string, number>;
  };
}

/**
 * Enrollment Response
 * Returned by getEnrollmentResponse function
 */
export interface EnrollmentResponse {
  /** Next state after processing user input */
  nextState: EnrollmentState;
  
  /** Message to speak/display to the user */
  message: string;
  
  /** Whether the enrollment is complete */
  isComplete: boolean;
}

/**
 * Create Initial Enrollment State
 * Returns the starting state for a new enrollment session
 */
export function createInitialEnrollmentState(): EnrollmentState {
  return {
    step: 'START',
    collectedData: {},
  };
}

/**
 * Get Enrollment Response
 * 
 * Processes user input based on current state and returns next state + message.
 * This is a deterministic state machine - no AI, pure business logic.
 * 
 * @param state - Current enrollment state
 * @param userInput - User's voice/text input
 * @returns EnrollmentResponse with next state and message
 */
export function getEnrollmentResponse(
  state: EnrollmentState,
  userInput: string
): EnrollmentResponse {
  const input = userInput.trim().toLowerCase();
  
  // Handle unrelated questions politely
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
    
    case 'PLAN_SELECTION':
      return handlePlanSelectionStep(state, input);
    
    case 'CONTRIBUTION':
      return handleContributionStep(state, input);
    
    case 'INVESTMENT':
      return handleInvestmentStep(state, input);
    
    case 'MANUAL_RISK':
      return handleManualRiskStep(state, input);
    
    case 'MANUAL_FUNDS':
      return handleManualFundsStep(state, input);
    
    case 'MANUAL_ALLOCATION':
      return handleManualAllocationStep(state, input);
    
    case 'REVIEW':
      return handleReviewStep(state, input);
    
    case 'CONFIRMED':
      return {
        nextState: state,
        message: "Your enrollment is complete. Thank you for enrolling in your retirement plan!",
        isComplete: true,
      };
    
    default:
      return {
        nextState: state,
        message: "I'm not sure what you mean. Let's start over. Are you enrolling for the first time, or updating your existing plan?",
        isComplete: false,
      };
  }
}

/**
 * Handle START Step
 * Asks if this is first-time enrollment or updating existing plan
 */
function handleStartStep(state: EnrollmentState, input: string): EnrollmentResponse {
  // Check for first-time enrollment indicators
  if (matchesPattern(input, ['first', 'new', 'enroll', 'start', 'begin', 'yes', 'yeah', 'sure', 'okay', 'ok'])) {
    return {
      nextState: {
        ...state,
        step: 'ELIGIBILITY',
        isFirstTime: true,
        collectedData: {
          ...state.collectedData,
          isFirstTime: true,
        },
      },
      message: "Great! Let's check your eligibility. Are you currently employed and eligible for the 401(k) plan?",
      isComplete: false,
    };
  }
  
  // Check for updating existing plan
  if (matchesPattern(input, ['update', 'change', 'modify', 'edit', 'existing', 'current', 'already'])) {
    return {
      nextState: {
        ...state,
        step: 'ELIGIBILITY',
        isFirstTime: false,
        collectedData: {
          ...state.collectedData,
          isFirstTime: false,
        },
      },
      message: "I'll help you update your plan. Let's verify your eligibility first. Are you currently enrolled in the 401(k) plan?",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "I need to know if this is your first time enrolling, or if you're updating an existing plan. Please say 'first time' or 'updating'.",
    isComplete: false,
  };
}

/**
 * Handle ELIGIBILITY Step
 * Confirms eligibility (mocked as eligible)
 */
function handleEligibilityStep(state: EnrollmentState, input: string): EnrollmentResponse {
  // Accept any positive response
  if (matchesPattern(input, ['yes', 'yeah', 'yep', 'sure', 'okay', 'ok', 'eligible', 'enrolled', 'correct', 'right'])) {
    return {
      nextState: {
        ...state,
        step: 'PLAN_SELECTION',
        isEligible: true,
      },
      message: "Perfect! You're eligible. Now, which plan would you like? We offer Traditional 401(k) and Roth 401(k). Most people choose Traditional 401(k). Which would you prefer?",
      isComplete: false,
    };
  }
  
  // Negative response - provide guidance
  if (matchesPattern(input, ['no', 'nope', 'not', "don't", "can't", "cannot"])) {
    return {
      nextState: state,
      message: "I understand you may have questions about eligibility. For this enrollment, let's proceed. Please confirm you're eligible by saying 'yes'.",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please confirm your eligibility. Say 'yes' if you're eligible for the 401(k) plan.",
    isComplete: false,
  };
}

/**
 * Handle PLAN_SELECTION Step
 * Confirms plan type (defaults to 401(k))
 */
function handlePlanSelectionStep(state: EnrollmentState, input: string): EnrollmentResponse {
  // Check for Roth 401(k)
  if (matchesPattern(input, ['roth', 'roath'])) {
    return {
      nextState: {
        ...state,
        step: 'CONTRIBUTION',
        planType: 'Roth 401(k)',
        collectedData: {
          ...state.collectedData,
          planType: 'Roth 401(k)',
        },
      },
      message: "Great choice! Roth 401(k) contributions are after-tax, so withdrawals in retirement are tax-free. What percentage of your salary would you like to contribute? Most people start with 6% to get the full employer match.",
      isComplete: false,
    };
  }
  
  // Check for Traditional 401(k) or default
  if (matchesPattern(input, ['traditional', '401k', '401', 'standard', 'regular', 'default', 'yes', 'yeah', 'okay', 'ok', 'sure', 'that', 'one', 'first'])) {
    return {
      nextState: {
        ...state,
        step: 'CONTRIBUTION',
        planType: '401(k)',
        collectedData: {
          ...state.collectedData,
          planType: '401(k)',
        },
      },
      message: "Excellent! Traditional 401(k) contributions are pre-tax, which reduces your taxable income now. What percentage of your salary would you like to contribute? Most people start with 6% to get the full employer match.",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please choose either Traditional 401(k) or Roth 401(k). Which would you prefer?",
    isComplete: false,
  };
}

/**
 * Handle CONTRIBUTION Step
 * Parses percentage or dollar amount and validates
 */
function handleContributionStep(state: EnrollmentState, input: string): EnrollmentResponse {
  // Try to extract percentage
  const percentageMatch = input.match(/(\d+(?:\.\d+)?)\s*%/);
  if (percentageMatch) {
    const percentage = parseFloat(percentageMatch[1]);
    if (percentage >= 1 && percentage <= 100) {
      return {
        nextState: {
          ...state,
          step: 'INVESTMENT',
          contributionPercentage: percentage,
          collectedData: {
            ...state.collectedData,
            contributionPercentage: percentage,
          },
        },
        message: `Perfect! You're contributing ${percentage}% of your salary. Now, how would you like to invest? You can choose DEFAULT for automatic allocation, MANUAL to select funds yourself, or ADVISOR for personalized guidance. Which would you prefer?`,
        isComplete: false,
      };
    } else {
      return {
        nextState: state,
        message: "Please enter a percentage between 1% and 100%. Most people start with 6% to get the full employer match.",
        isComplete: false,
      };
    }
  }
  
  // Try to extract just a number (assume percentage if reasonable)
  const numberMatch = input.match(/(\d+(?:\.\d+)?)/);
  if (numberMatch) {
    const number = parseFloat(numberMatch[1]);
    if (number >= 1 && number <= 100) {
      // Assume it's a percentage
      return {
        nextState: {
          ...state,
          step: 'INVESTMENT',
          contributionPercentage: number,
          collectedData: {
            ...state.collectedData,
            contributionPercentage: number,
          },
        },
        message: `Perfect! You're contributing ${number}% of your salary. Now, how would you like to invest? You can choose DEFAULT for automatic allocation, MANUAL to select funds yourself, or ADVISOR for personalized guidance. Which would you prefer?`,
        isComplete: false,
      };
    } else if (number >= 100) {
      // Assume it's a dollar amount
      return {
        nextState: {
          ...state,
          step: 'INVESTMENT',
          contributionAmount: number,
          collectedData: {
            ...state.collectedData,
            contributionAmount: number,
          },
        },
        message: `Great! You're contributing $${number.toLocaleString()} per year. Now, how would you like to invest? You can choose DEFAULT for automatic allocation, MANUAL to select funds yourself, or ADVISOR for personalized guidance. Which would you prefer?`,
        isComplete: false,
      };
    }
  }
  
  // Check for common percentage phrases
  if (matchesPattern(input, ['six', '6'])) {
    return {
      nextState: {
        ...state,
        step: 'INVESTMENT',
        contributionPercentage: 6,
        collectedData: {
          ...state.collectedData,
          contributionPercentage: 6,
        },
      },
      message: "Perfect! You're contributing 6% of your salary, which will get you the full employer match. Now, how would you like to invest? You can choose DEFAULT for automatic allocation, MANUAL to select funds yourself, or ADVISOR for personalized guidance. Which would you prefer?",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please tell me what percentage of your salary you'd like to contribute, for example '6 percent' or '10%'. Most people start with 6% to get the full employer match.",
    isComplete: false,
  };
}

/**
 * Handle INVESTMENT Step
 * Accepts DEFAULT, MANUAL, or ADVISOR
 */
function handleInvestmentStep(state: EnrollmentState, input: string): EnrollmentResponse {
  // Check for DEFAULT
  if (matchesPattern(input, ['default', 'automatic', 'auto', 'recommended', 'suggested', 'easy', 'simple'])) {
    return {
      nextState: {
        ...state,
        step: 'REVIEW',
        investmentStrategy: 'DEFAULT',
        collectedData: {
          ...state.collectedData,
          investmentStrategy: 'DEFAULT',
        },
      },
      message: "Great! You've chosen the default automatic allocation. Let me review your selections with you.",
      isComplete: false,
    };
  }
  
  // Check for MANUAL → start manual investment sub-flow (Risk → Funds → Allocation)
  if (matchesPattern(input, ['manual', 'myself', 'choose', 'select', 'pick', 'custom', 'own'])) {
    return {
      nextState: {
        ...state,
        step: 'MANUAL_RISK',
        investmentStrategy: 'MANUAL',
        collectedData: {
          ...state.collectedData,
          investmentStrategy: 'MANUAL',
        },
      },
      message: "You’ll pick your own funds. First, how much risk are you comfortable with?",
      isComplete: false,
    };
  }
  
  // Check for ADVISOR
  if (matchesPattern(input, ['advisor', 'adviser', 'guidance', 'help', 'assistance', 'personalized', 'professional'])) {
    return {
      nextState: {
        ...state,
        step: 'REVIEW',
        investmentStrategy: 'ADVISOR',
        collectedData: {
          ...state.collectedData,
          investmentStrategy: 'ADVISOR',
        },
      },
      message: "Excellent! You'll work with an advisor for personalized guidance. Let me review your selections with you.",
      isComplete: false,
    };
  }
  
  // Invalid input - repeat the question
  return {
    nextState: state,
    message: "Please choose one: DEFAULT for automatic allocation, MANUAL to select funds yourself, or ADVISOR for personalized guidance. Which would you prefer?",
    isComplete: false,
  };
}

/**
 * Handle MANUAL_RISK Step
 * Accepts conservative | moderate | growth | aggressive (UI cards/scale)
 */
function handleManualRiskStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const level = (['conservative', 'moderate', 'growth', 'aggressive'] as const).find(
    (l) => input.includes(l)
  );
  if (level) {
    return {
      nextState: {
        ...state,
        step: 'MANUAL_FUNDS',
        manualRiskLevel: level,
        collectedData: { ...state.collectedData, manualRiskLevel: level },
      },
      message: `Got it, ${level}. Next, pick one fund per category.`,
      isComplete: false,
    };
  }
  return {
    nextState: state,
    message: "Choose how much risk you’re comfortable with: Conservative, Moderate, Growth, or Aggressive.",
    isComplete: false,
  };
}

/**
 * Handle MANUAL_FUNDS Step
 * Input format: "funds:id1,id2,id3" (comma-separated fund ids from UI)
 */
function handleManualFundsStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const prefix = 'funds:';
  if (input.startsWith(prefix)) {
    const ids = input.slice(prefix.length).split(',').map((s) => s.trim()).filter(Boolean);
    if (ids.length >= 1) {
      const allocations: Record<string, number> = {};
      ids.forEach((id, i) => {
        allocations[id] = ids.length === 1 ? 100 : Math.floor(100 / ids.length) + (i < 100 % ids.length ? 1 : 0);
      });
      return {
        nextState: {
          ...state,
          step: 'MANUAL_ALLOCATION',
          manualSelectedFundIds: ids,
          manualAllocations: allocations,
        },
        message: "Now set the percentage for each fund. Total must equal 100%.",
        isComplete: false,
      };
    }
  }
  return {
    nextState: state,
    message: "Select at least one fund in each category, then continue.",
    isComplete: false,
  };
}

/**
 * Handle MANUAL_ALLOCATION Step
 * Input format: "alloc:id1:50,id2:30,id3:20" — only accepted when sum === 100
 */
function handleManualAllocationStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const prefix = 'alloc:';
  if (input.startsWith(prefix) && state.manualSelectedFundIds?.length) {
    const pairs = input.slice(prefix.length).split(',');
    const alloc: Record<string, number> = {};
    let sum = 0;
    for (const p of pairs) {
      const [id, v] = p.split(':');
      if (!id || v === undefined) continue;
      const num = parseFloat(v);
      if (!Number.isFinite(num) || num < 0 || num > 100) continue;
      alloc[id.trim()] = num;
      sum += num;
    }
    const validIds = state.manualSelectedFundIds.every((id) => id in alloc);
    if (validIds && Math.abs(sum - 100) < 0.01) {
      return {
        nextState: {
          ...state,
          step: 'REVIEW',
          manualAllocations: alloc,
          collectedData: {
            ...state.collectedData,
            manualAllocations: alloc,
          },
        },
        message: "Allocation looks good. Here’s your summary.",
        isComplete: false,
      };
    }
    if (validIds) {
      return {
        nextState: state,
        message: `Total is ${sum.toFixed(0)}%. Adjust so it equals 100%.`,
        isComplete: false,
      };
    }
  }
  return {
    nextState: state,
    message: "Set a percentage for each fund. Total must equal 100%.",
    isComplete: false,
  };
}

/**
 * Handle REVIEW Step
 * Summarizes selections and asks for confirmation
 */
function handleReviewStep(state: EnrollmentState, input: string): EnrollmentResponse {
  // Build summary message
  const summary = buildReviewSummary(state);
  
  // Check for confirmation
  if (matchesPattern(input, ['yes', 'yeah', 'yep', 'correct', 'right', 'confirm', 'proceed', 'submit', 'finish', 'complete', 'okay', 'ok'])) {
    return {
      nextState: {
        ...state,
        step: 'CONFIRMED',
      },
      message: "Perfect! Your enrollment has been submitted successfully. You'll receive a confirmation email shortly. Thank you for enrolling in your retirement plan!",
      isComplete: true,
    };
  }
  
  // Manual flow: "edit allocation" / "edit selection" → back to MANUAL_ALLOCATION
  if (state.investmentStrategy === 'MANUAL' && matchesPattern(input, ['edit', 'change allocation', 'change funds', 'change selection', 'go back'])) {
    return {
      nextState: { ...state, step: 'MANUAL_ALLOCATION' },
      message: "You can adjust your allocation below.",
      isComplete: false,
    };
  }
  
  // Default / Advisor: "edit selection" / "edit investment" → back to INVESTMENT
  if ((state.investmentStrategy === 'DEFAULT' || state.investmentStrategy === 'ADVISOR') && matchesPattern(input, ['edit', 'edit selection', 'edit investment', 'change selection', 'change investment'])) {
    return {
      nextState: { ...state, step: 'INVESTMENT' },
      message: "You can change your investment choice below.",
      isComplete: false,
    };
  }
  
  // Check for changes (full restart)
  if (matchesPattern(input, ['no', 'change', 'modify', 'different', 'wrong', 'start over'])) {
    return {
      nextState: {
        ...state,
        step: 'START',
        collectedData: {},
      },
      message: "No problem! Let's start over. Are you enrolling for the first time, or updating your existing plan?",
      isComplete: false,
    };
  }
  
  // Show summary and ask for confirmation
  return {
    nextState: state,
    message: `${summary} Does this look correct? Say 'yes' to confirm or 'no' to start over.`,
    isComplete: false,
  };
}

/**
 * Build Review Summary
 * Creates a summary message of all collected data
 */
function buildReviewSummary(state: EnrollmentState): string {
  const parts: string[] = [];
  
  parts.push("Here's a summary of your enrollment:");
  
  if (state.collectedData.planType) {
    parts.push(`Plan type: ${state.collectedData.planType}`);
  }
  
  if (state.collectedData.contributionPercentage !== undefined) {
    parts.push(`Contribution: ${state.collectedData.contributionPercentage}% of your salary`);
  } else if (state.collectedData.contributionAmount !== undefined) {
    parts.push(`Contribution: $${state.collectedData.contributionAmount.toLocaleString()} per year`);
  }
  
  if (state.collectedData.investmentStrategy) {
    const strategyText = {
      'DEFAULT': 'Default automatic allocation',
      'MANUAL': 'Manual fund selection',
      'ADVISOR': 'Advisor-guided investment',
    }[state.collectedData.investmentStrategy] || state.collectedData.investmentStrategy;
    parts.push(`Investment strategy: ${strategyText}`);
  }
  
  if (state.collectedData.manualRiskLevel) {
    parts.push(`Risk comfort: ${state.collectedData.manualRiskLevel}`);
  }
  if (state.collectedData.manualAllocations && Object.keys(state.collectedData.manualAllocations).length) {
    const allocParts = Object.entries(state.collectedData.manualAllocations)
      .map(([, pct]) => `${pct}%`)
      .join(', ');
    parts.push(`Allocation: ${allocParts} (100% total)`);
  }
  
  return parts.join(' ');
}

/**
 * Check if input is an unrelated question
 * Returns true if the input seems unrelated to the current enrollment step
 */
function isUnrelatedQuestion(input: string, currentStep: EnrollmentStep): boolean {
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
  
  // Allow questions that are relevant to enrollment
  const enrollmentKeywords = [
    'enroll', 'enrollment', 'plan', 'contribution', 'invest', 'investment',
    '401k', 'roth', 'traditional', 'percentage', 'percent', 'amount',
    'default', 'manual', 'advisor', 'confirm', 'review', 'eligibility',
  ];
  
  // Check if it matches unrelated patterns
  const isUnrelatedPattern = unrelatedPatterns.some(pattern => pattern.test(input));
  
  // But allow if it contains enrollment keywords
  const hasEnrollmentKeyword = enrollmentKeywords.some(keyword => input.includes(keyword));
  
  return isUnrelatedPattern && !hasEnrollmentKeyword;
}

/**
 * Get response for unrelated questions
 * Provides polite redirection back to enrollment flow
 */
function getUnrelatedQuestionResponse(currentStep: EnrollmentStep): string {
  const stepMessages: Record<EnrollmentStep, string> = {
    'START': "I'm here to help you enroll in your retirement plan. Are you enrolling for the first time, or updating your existing plan?",
    'ELIGIBILITY': "Let's focus on your enrollment. Are you currently eligible for the 401(k) plan?",
    'PLAN_SELECTION': "Let's continue with your enrollment. Which plan would you like: Traditional 401(k) or Roth 401(k)?",
    'CONTRIBUTION': "Let's continue with your enrollment. What percentage of your salary would you like to contribute?",
    'INVESTMENT': "Let's continue with your enrollment. How would you like to invest: DEFAULT, MANUAL, or ADVISOR?",
    'MANUAL_RISK': "Choose how much risk you're comfortable with: Conservative, Moderate, Growth, or Aggressive.",
    'MANUAL_FUNDS': "Pick one fund per category, then continue.",
    'MANUAL_ALLOCATION': "Set the percentage for each fund. Total must equal 100%.",
    'REVIEW': "Let's finish your enrollment. Does the summary look correct?",
    'CONFIRMED': "Your enrollment is complete. Is there anything else you'd like to know?",
  };
  
  return stepMessages[currentStep] || "Let's continue with your enrollment.";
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
