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
  | 'INTENT'
  | 'ELIGIBILITY'
  | 'CURRENT_AGE'
  | 'RETIREMENT_AGE'
  | 'LOCATION'
  | 'PLAN_RECOMMENDATION'
  | 'CONTRIBUTION'
  | 'MONEY_HANDLING'
  | 'MANUAL_RISK'
  | 'MANUAL_FUNDS'
  | 'MANUAL_ALLOCATION'
  | 'REVIEW'
  | 'INELIGIBLE'
  | 'CONFIRMED';

/** Risk comfort for manual investment flow */
export type ManualRiskLevel = 'conservative' | 'moderate' | 'growth' | 'aggressive';

export type PlanChoice = 'PAY_TAX_LATER' | 'PAY_TAX_NOW';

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
  
  /** Eligibility status (provided by backend; no user questions) */
  isEligible?: boolean;
  
  currentAge?: number;
  retirementAge?: number;
  yearsToRetirement?: number;
  workCountry?: string;

  recommendedPlanChoice?: PlanChoice;
  selectedPlanChoice?: PlanChoice;

  /** Selected plan type (internal mapping for UI/summary) */
  planType?: '401(k)' | 'Roth 401(k)';
  
  /** Contribution percentage (0-100) */
  contributionPercentage?: number;
  
  /** How your money is handled */
  investmentStrategy?: InvestmentStrategy;
  
  /** Manual flow: risk comfort (MANUAL_RISK) */
  manualRiskLevel?: ManualRiskLevel;
  /** Manual flow: selected fund ids (MANUAL_FUNDS → MANUAL_ALLOCATION) */
  manualSelectedFundIds?: string[];
  /** Manual flow: allocation % by fund id (MANUAL_ALLOCATION), must sum to 100 */
  manualAllocations?: Record<string, number>;
  
  /** Collected data for review */
  collectedData: {
    planType?: string;
    contributionPercentage?: number;
    investmentStrategy?: string;
    manualRiskLevel?: string;
    manualFundNames?: string[];
    manualAllocations?: Record<string, number>;
    currentAge?: number;
    retirementAge?: number;
    yearsToRetirement?: number;
    workCountry?: string;
    recommendedPlanChoice?: PlanChoice;
    selectedPlanChoice?: PlanChoice;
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
export function createInitialEnrollmentState(options?: { isEligible?: boolean }): EnrollmentState {
  return {
    step: 'INTENT',
    isEligible: options?.isEligible,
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
  
  // Process based on current step
  switch (state.step) {
    case 'INTENT':
      return handleIntentStep(state, input);
    
    case 'ELIGIBILITY':
      return handleEligibilityStep(state);
    
    case 'CURRENT_AGE':
      return handleCurrentAgeStep(state, input);
    
    case 'RETIREMENT_AGE':
      return handleRetirementAgeStep(state, input);
    
    case 'LOCATION':
      return handleLocationStep(state, input);
    
    case 'PLAN_RECOMMENDATION':
      return handlePlanRecommendationStep(state, input);
    
    case 'CONTRIBUTION':
      return handleContributionStep(state, input);
    
    case 'MONEY_HANDLING':
      return handleMoneyHandlingStep(state, input);
    
    case 'MANUAL_RISK':
      return handleManualRiskStep(state, input);
    
    case 'MANUAL_FUNDS':
      return handleManualFundsStep(state, input);
    
    case 'MANUAL_ALLOCATION':
      return handleManualAllocationStep(state, input);
    
    case 'REVIEW':
      return handleReviewStep(state, input);
    
    case 'INELIGIBLE':
      return {
        nextState: state,
        message: "You cannot enroll in this plan right now. If you think this is a mistake, contact your HR team.",
        isComplete: true,
      };
    
    case 'CONFIRMED':
      return {
        nextState: state,
        message: "All set. Your enrollment has been submitted.",
        isComplete: true,
      };
    
    default:
      return {
        nextState: state,
        message: "To get started, say or select: “I want to enroll.”",
        isComplete: false,
      };
  }
}

function handleIntentStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const wantsEnroll =
    input.includes("enroll") ||
    input.includes("enrollment") ||
    input.includes("start retirement") ||
    input.includes("start my retirement") ||
    input.includes("start plan") ||
    input.includes("retirement plan") ||
    input.includes("sign up");

  if (!wantsEnroll) {
    return {
      nextState: state,
      message: "To get started, say or select: “I want to enroll.”",
      isComplete: false,
    };
  }

  const eligible = state.isEligible ?? true;
  if (!eligible) {
    return {
      nextState: { ...state, step: "INELIGIBLE", isEligible: false },
      message: "I checked your account. You cannot enroll in this plan right now.",
      isComplete: true,
    };
  }

  return {
    nextState: {
      ...state,
      step: "CURRENT_AGE",
      isEligible: true,
      collectedData: { ...state.collectedData },
    },
    message: "Thanks — let’s get started with enrollment. How old are you right now?",
    isComplete: false,
  };
}

function handleEligibilityStep(state: EnrollmentState): EnrollmentResponse {
  const eligible = state.isEligible ?? true;
  if (!eligible) {
    return {
      nextState: { ...state, step: "INELIGIBLE", isEligible: false },
      message: "I checked your account. You cannot enroll in this plan right now.",
      isComplete: true,
    };
  }
  return {
    nextState: { ...state, step: "CURRENT_AGE", isEligible: true },
    message: "Okay — let’s get started. How old are you right now?",
    isComplete: false,
  };
}

function handleCurrentAgeStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const age = extractNumber(input);
  if (age !== null && age >= 14 && age <= 100) {
    return {
      nextState: {
        ...state,
        step: "RETIREMENT_AGE",
        currentAge: age,
        collectedData: { ...state.collectedData, currentAge: age },
      },
      message: "At what age do you want to stop working?",
      isComplete: false,
    };
  }

  if (age !== null && age < 14) {
    return {
      nextState: state,
      message: "That seems a bit low for retirement enrollment. Please enter your current age.",
      isComplete: false,
    };
  }

  if (age !== null && age > 100) {
    return {
      nextState: state,
      message: "That age looks higher than expected. Please enter your current age.",
      isComplete: false,
    };
  }

  return {
    nextState: state,
    message: "I didn’t catch a valid age. Please enter your current age in years.",
    isComplete: false,
  };
}

function handleRetirementAgeStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const currentAge = state.currentAge;
  const retireAge = extractNumber(input);
  if (currentAge !== undefined && retireAge !== null && retireAge >= currentAge + 1 && retireAge <= 100) {
    const years = retireAge - currentAge;
    return {
      nextState: {
        ...state,
        step: "LOCATION",
        retirementAge: retireAge,
        yearsToRetirement: years,
        collectedData: {
          ...state.collectedData,
          retirementAge: retireAge,
          yearsToRetirement: years,
        },
      },
      message: `You have ${years} years to save for retirement. Which country do you work in?`,
      isComplete: false,
    };
  }
  return {
    nextState: state,
    message: "At what age do you want to stop working?",
    isComplete: false,
  };
}

function handleLocationStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const country = input.trim();
  if (country.length >= 2) {
    const currentAge = state.currentAge ?? 0;
    const years = state.yearsToRetirement ?? 0;
    const recommend: PlanChoice =
      currentAge <= 35 || years >= 25 ? "PAY_TAX_NOW" : "PAY_TAX_LATER";

    const recommendedTitle = recommend === "PAY_TAX_NOW" ? "Pay tax now" : "Pay tax later";

    return {
      nextState: {
        ...state,
        step: "PLAN_RECOMMENDATION",
        workCountry: country,
        recommendedPlanChoice: recommend,
        collectedData: {
          ...state.collectedData,
          workCountry: country,
          recommendedPlanChoice: recommend,
        },
      },
      message:
        "Based on your details, here are the plans available to you. " +
        `Based on your age and time to retire, I recommend: ${recommendedTitle}. ` +
        "You can choose the other one if you want. " +
        "Which one do you want: Pay tax later, or Pay tax now?",
      isComplete: false,
    };
  }
  return {
    nextState: state,
    message: "Which country do you work in?",
    isComplete: false,
  };
}

function handlePlanRecommendationStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const recommend = state.recommendedPlanChoice ?? "PAY_TAX_LATER";
  const wantsLater =
    input.includes("pay tax later") || input === "later" || input.includes("later") || input.includes("traditional") || input.includes("401");
  const wantsNow =
    input.includes("pay tax now") || input === "now" || input.includes("now") || input.includes("roth");

  if (!wantsLater && !wantsNow) {
    const recommendedTitle = recommend === "PAY_TAX_NOW" ? "Pay tax now" : "Pay tax later";
    return {
      nextState: state,
      message:
        "Based on your details, here are the plans available to you. " +
        `Based on your age and time to retire, I recommend: ${recommendedTitle}. ` +
        "You can choose the other one if you want. " +
        "Choose one: Pay tax later, or Pay tax now.",
      isComplete: false,
    };
  }

  const choice: PlanChoice = wantsNow ? "PAY_TAX_NOW" : "PAY_TAX_LATER";
  const planType = choice === "PAY_TAX_NOW" ? "Roth 401(k)" : "401(k)";

  return {
    nextState: {
      ...state,
      step: "CONTRIBUTION",
      selectedPlanChoice: choice,
      planType,
      collectedData: {
        ...state.collectedData,
        selectedPlanChoice: choice,
        planType: choice === "PAY_TAX_NOW" ? "Pay tax now" : "Pay tax later",
      },
    },
    message:
      "How much of your salary do you want to save each month? " +
      "Many people start with 6%. You can change this later.",
    isComplete: false,
  };
}

/**
 * Handle CONTRIBUTION Step
 * Parses percentage or dollar amount and validates
 */
function handleContributionStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const unsure =
    input.includes("don't know") ||
    input.includes("dont know") ||
    input.includes("not sure") ||
    input.includes("no idea") ||
    input.includes("you pick") ||
    input.includes("whatever");

  const pctFromPercent = (() => {
    const m = input.match(/(\d+(?:\.\d+)?)\s*%/);
    if (!m) return null;
    const v = parseFloat(m[1]);
    return Number.isFinite(v) ? v : null;
  })();

  const pctFromNumber = pctFromPercent === null ? extractNumber(input) : null;
  const pct = unsure ? 6 : pctFromPercent ?? pctFromNumber;

  if (pct !== null && pct >= 1 && pct <= 100) {
    return {
      nextState: {
        ...state,
        step: "MONEY_HANDLING",
        contributionPercentage: pct,
        collectedData: { ...state.collectedData, contributionPercentage: pct },
      },
      message:
        "How do you want your money handled? " +
        "Say: Let the system handle it. " +
        "Or: I want to choose myself. " +
        "Or: Talk to an advisor later.",
      isComplete: false,
    };
  }

  return {
    nextState: state,
    message:
      "How much of your salary do you want to save each month? " +
      "Many people start with 6%. You can change this later.",
    isComplete: false,
  };
}

function handleMoneyHandlingStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const wantsSystem =
    input.includes("system") ||
    input.includes("handle it") ||
    input.includes("let the system") ||
    input.includes("automatic") ||
    input.includes("default");

  const wantsManual =
    input.includes("choose myself") ||
    input.includes("i want to choose") ||
    input.includes("myself") ||
    input.includes("manual");

  const wantsAdvisor =
    input.includes("advisor") ||
    input.includes("talk to an advisor") ||
    input.includes("advisor later") ||
    input.includes("later");

  if (wantsManual) {
    return {
      nextState: {
        ...state,
        step: "MANUAL_RISK",
        investmentStrategy: "MANUAL",
        collectedData: { ...state.collectedData, investmentStrategy: "MANUAL" },
      },
      message: "How much ups and downs are you okay with?",
      isComplete: false,
    };
  }

  if (wantsAdvisor) {
    return {
      nextState: {
        ...state,
        step: "REVIEW",
        investmentStrategy: "ADVISOR",
        collectedData: { ...state.collectedData, investmentStrategy: "ADVISOR" },
      },
      message: "Review your choices below.",
      isComplete: false,
    };
  }

  if (wantsSystem) {
    return {
      nextState: {
        ...state,
        step: "REVIEW",
        investmentStrategy: "DEFAULT",
        collectedData: { ...state.collectedData, investmentStrategy: "DEFAULT" },
      },
      message: "Review your choices below.",
      isComplete: false,
    };
  }

  return {
    nextState: state,
    message:
      "How do you want your money handled? " +
      "Say: Let the system handle it. " +
      "Or: I want to choose myself. " +
      "Or: Talk to an advisor later.",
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
      message: "Okay. Next, pick one fund in each group.",
      isComplete: false,
    };
  }
  return {
    nextState: state,
    message: "How much ups and downs are you okay with?",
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
        message: "How do you want to split your money?",
        isComplete: false,
      };
    }
  }
  return {
    nextState: state,
    message: "Pick one fund in each group, then continue.",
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
        message: "Split looks good. Review your choices below.",
        isComplete: false,
      };
    }
    if (validIds) {
      return {
        nextState: state,
        message: "That split doesn't add up yet. Please adjust it and try again.",
        isComplete: false,
      };
    }
  }
  return {
    nextState: state,
    message: "How do you want to split your money?",
    isComplete: false,
  };
}

/**
 * Handle REVIEW Step
 * Summarizes selections and asks for confirmation
 */
function handleReviewStep(state: EnrollmentState, input: string): EnrollmentResponse {
  const yes = matchesPattern(input, ["yes", "yep", "ok", "okay", "submit", "confirm"]);
  const no = matchesPattern(input, ["no", "not now", "later"]);
  const edit = matchesPattern(input, ["edit", "change"]);

  if (yes) {
    return {
      nextState: { ...state, step: "CONFIRMED" },
      message: "Done. I submitted your enrollment.",
      isComplete: true,
    };
  }

  if (edit) {
    if (state.investmentStrategy === "MANUAL") {
      return {
        nextState: { ...state, step: "MANUAL_ALLOCATION" },
        message: "Okay. You can change how you split your money.",
        isComplete: false,
      };
    }
    return {
      nextState: { ...state, step: "MONEY_HANDLING" },
      message: "Okay. How do you want your money handled?",
      isComplete: false,
    };
  }

  if (no) {
    return {
      nextState: state,
      message: "Okay. You can change this later. Do you want me to submit this now?",
      isComplete: false,
    };
  }

  const planLabel =
    state.selectedPlanChoice === "PAY_TAX_NOW" ? "Pay tax now" : "Pay tax later";
  const savePct = state.contributionPercentage ?? 6;
  const handling =
    state.investmentStrategy === "MANUAL"
      ? "You choose yourself"
      : state.investmentStrategy === "ADVISOR"
      ? "Talk to an advisor later"
      : "Let the system handle it";

  return {
    nextState: state,
    message:
      `Plan: ${planLabel}. ` +
      `Saving: ${savePct}%. ` +
      `How your money is handled: ${handling}. ` +
      "You can change this later. Do you want me to submit this now?",
    isComplete: false,
  };
}

function extractNumber(input: string): number | null {
  const m = input.match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const v = parseFloat(m[1]);
  return Number.isFinite(v) ? v : null;
}

function matchesPattern(input: string, patterns: string[]): boolean {
  const s = input.toLowerCase();
  return patterns.some((p) => s.includes(p.toLowerCase()));
}
