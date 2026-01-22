/**
 * Retirement Calculator - Deterministic Projection Logic
 * 
 * Formulas:
 * - n = years until retirement
 * - r_net = expected annual return rate (net of fees)
 * - fv_existing = future value of current balance
 * - fv_contrib = future value of contributions
 * - projected_balance = fv_existing + fv_contrib
 * - projected_annual_income = projected_balance * withdrawal_rate
 * - replacement_rate = (projected_annual_income / final_salary) * 100
 */

export interface RetirementInputs {
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  salary: number;
  contributionPct: number;
  employerMatchPct?: number;
  employerMatchLimit?: number;
  expectedReturnRate: number;
  salaryGrowthRate?: number;
  withdrawalRate?: number;
}

export interface RetirementProjection {
  projectedBalance: number;
  projectedAnnualIncome: number;
  finalSalary: number;
  replacementRate: number;
  totalContributions: number;
  totalGrowth: number;
}

/**
 * Round to specified decimal places
 */
export function round(value: number, decimals: number = 2): number {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

/**
 * Calculate future value with compound interest
 */
function futureValue(
  principal: number,
  rate: number,
  periods: number
): number {
  if (rate === 0) return principal * periods;
  return principal * Math.pow(1 + rate, periods);
}

/**
 * Calculate future value of annuity (regular contributions)
 */
function futureValueAnnuity(
  payment: number,
  rate: number,
  periods: number
): number {
  if (rate === 0) return payment * periods;
  return payment * ((Math.pow(1 + rate, periods) - 1) / rate);
}

/**
 * Project retirement outcomes based on inputs
 */
export function projectRetirement(inputs: RetirementInputs): RetirementProjection {
  const {
    currentAge,
    retirementAge,
    currentBalance,
    salary,
    contributionPct,
    employerMatchPct = 0.5,
    employerMatchLimit = 0.06,
    expectedReturnRate = 0.06,
    salaryGrowthRate = 0.03,
    withdrawalRate = 0.04,
  } = inputs;

  // Edge case: retirement age <= current age
  if (retirementAge <= currentAge) {
    return {
      projectedBalance: currentBalance,
      projectedAnnualIncome: currentBalance * withdrawalRate,
      finalSalary: salary,
      replacementRate: (currentBalance * withdrawalRate / salary) * 100,
      totalContributions: 0,
      totalGrowth: 0,
    };
  }

  const n = retirementAge - currentAge; // years until retirement
  const r_net = expectedReturnRate; // annual return rate (net of fees)

  // Calculate annual contribution amounts
  const annualContribution = (salary * contributionPct) / 100;
  
  // Calculate employer match (capped at match limit)
  const matchableContribution = Math.min(contributionPct / 100, employerMatchLimit);
  const annualEmployerMatch = (salary * matchableContribution * employerMatchPct);
  
  const totalAnnualContribution = annualContribution + annualEmployerMatch;

  // Project salary growth
  const finalSalary = salary * Math.pow(1 + salaryGrowthRate, n);

  // Future value of existing balance
  const fv_existing = futureValue(currentBalance, r_net, n);

  // Future value of contributions (growing annuity)
  // We need to account for salary growth in contributions
  let fv_contrib = 0;
  for (let year = 0; year < n; year++) {
    const yearSalary = salary * Math.pow(1 + salaryGrowthRate, year);
    const yearContribution = (yearSalary * contributionPct) / 100;
    const yearMatch = Math.min(yearContribution, yearSalary * employerMatchLimit) * employerMatchPct;
    const yearTotal = yearContribution + yearMatch;
    
    // Future value of this year's contribution
    const yearsToRetirement = n - year;
    fv_contrib += futureValue(yearTotal, r_net, yearsToRetirement);
  }

  // Total projected balance
  const projectedBalance = round(fv_existing + fv_contrib, 2);

  // Projected annual income (4% withdrawal rule)
  const projectedAnnualIncome = round(projectedBalance * withdrawalRate, 2);

  // Replacement rate
  const replacementRate = round((projectedAnnualIncome / finalSalary) * 100, 1);

  // Calculate total contributions and growth
  const totalContributions = round(
    Array.from({ length: n }, (_, i) => {
      const yearSalary = salary * Math.pow(1 + salaryGrowthRate, i);
      const yearContribution = (yearSalary * contributionPct) / 100;
      const yearMatch = Math.min(yearContribution, yearSalary * employerMatchLimit) * employerMatchPct;
      return yearContribution + yearMatch;
    }).reduce((sum, val) => sum + val, 0),
    2
  );

  const totalGrowth = round(projectedBalance - currentBalance - totalContributions, 2);

  return {
    projectedBalance,
    projectedAnnualIncome,
    finalSalary: round(finalSalary, 2),
    replacementRate,
    totalContributions,
    totalGrowth,
  };
}

