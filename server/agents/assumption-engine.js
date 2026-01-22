/**
 * Assumption Engine
 * Provides standard 401(k) defaults when user data is missing
 * Never blocks the flow - always provides reasonable assumptions
 */

const STANDARD_401K_DEFAULTS = {
  contributionLimit: 23000, // 2024 IRS limit
  catchUpLimit: 7500, // Age 50+ catch-up
  employerMatchPercent: 50, // 50% match
  employerMatchCap: 6, // Up to 6% of salary
  loanMaxPercent: 50, // Max 50% of vested balance
  loanMaxAmount: 50000, // IRS maximum
  loanTerm: 60, // 5 years standard
  withdrawalAge: 59.5, // Standard withdrawal age
  earlyWithdrawalPenalty: 10, // 10% penalty
  vestingSchedule: 'graded', // Graded vesting over 6 years
  planType: 'traditional', // Traditional 401(k)
  investmentOptions: ['conservative', 'moderate', 'aggressive'],
};

/**
 * Get assumptions based on intent and user context
 */
export function getAssumptions(intent, userContext = {}) {
  const assumptions = {};
  
  // Always assume standard 401(k) plan
  assumptions.planType = userContext.planType || STANDARD_401K_DEFAULTS.planType;
  assumptions.employerMatch = userContext.employerMatch || {
    percent: STANDARD_401K_DEFAULTS.employerMatchPercent,
    cap: STANDARD_401K_DEFAULTS.employerMatchCap,
  };
  
  // Intent-specific assumptions
  switch (intent) {
    case 'loan':
      assumptions.loanMaxPercent = STANDARD_401K_DEFAULTS.loanMaxPercent;
      assumptions.loanMaxAmount = STANDARD_401K_DEFAULTS.loanMaxAmount;
      assumptions.loanTerm = STANDARD_401K_DEFAULTS.loanTerm;
      assumptions.vestedBalance = userContext.vestedBalance || 'standard_vesting';
      break;
      
    case 'withdrawal':
      assumptions.withdrawalAge = STANDARD_401K_DEFAULTS.withdrawalAge;
      assumptions.penalty = STANDARD_401K_DEFAULTS.earlyWithdrawalPenalty;
      assumptions.vestedBalance = userContext.vestedBalance || 'standard_vesting';
      break;
      
    case 'contribution':
      assumptions.currentContribution = userContext.contributionRate || 6; // Default 6%
      assumptions.contributionLimit = STANDARD_401K_DEFAULTS.contributionLimit;
      assumptions.employerMatch = assumptions.employerMatch;
      break;
      
    case 'enrollment':
      assumptions.defaultContribution = 6; // Start at 6% for match
      assumptions.planType = assumptions.planType;
      assumptions.investmentOptions = STANDARD_401K_DEFAULTS.investmentOptions;
      break;
  }
  
  return assumptions;
}

/**
 * Format assumptions for display in response
 */
export function formatAssumptions(assumptions) {
  const formatted = [];
  
  if (assumptions.planType) {
    formatted.push(`Assuming a ${assumptions.planType} 401(k) plan`);
  }
  
  if (assumptions.employerMatch) {
    formatted.push(`Standard employer match: ${assumptions.employerMatch.percent}% up to ${assumptions.employerMatch.cap}% of salary`);
  }
  
  return formatted;
}





