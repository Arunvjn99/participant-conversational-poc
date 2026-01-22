/**
 * Mock Simulation Hook
 * Deterministic function for retirement projections
 * 
 * Assumptions:
 * - Conservative: 4% annual return
 * - Balanced: 6% annual return
 * - Aggressive: 7.5% annual return
 * - Salary growth: 3% per year
 * - Employer match: 6% of salary (100% match up to 6%)
 * - Withdrawal rate in retirement: 4% (4% rule)
 */

import { useState } from 'react';

interface SimulationInput {
  currentAge: number;
  retirementAge: number;
  contributionPct: number; // 0-100
  allocationMix: 'Conservative' | 'Balanced' | 'Aggressive';
  currentSalary?: number;
  existingSavings?: number;
  // New parameters for contribution page
  annualIncreasePct?: number; // Annual increase percentage (e.g., 1 for 1%)
  frequency?: 'weekly' | 'bi-weekly' | 'monthly'; // Pay frequency
  expectedReturnRate?: number; // Override default return rate
  salaryGrowthRate?: number; // Override default salary growth
}

interface SimulationResult {
  projectedBalance: number;
  monthlyIncome: number;
  replacementRate: number;
  readinessDelta: number;
  // New fields for two-series chart
  baseSeries: Array<{ year: number; balance: number }>;
  increaseSeries: Array<{ year: number; balance: number }> | null;
  projectedBalanceBase: number;
  projectedBalanceIncreased: number | null;
}

const EXPECTED_RETURNS = {
  Conservative: 0.04,
  Balanced: 0.06,
  Aggressive: 0.075,
} as const;

const DEFAULT_SALARY_GROWTH = 0.03;
const EMPLOYER_MATCH_RATE = 0.06;
const WITHDRAWAL_RATE = 0.04;

/**
 * Calculate projected balance over time with optional annual contribution increase
 * @param input - Simulation parameters
 * @param applyIncrease - Whether to apply annual increase to contribution percentage
 * @returns Array of {year, balance} data points
 */
const calculateProjectionSeries = (
  input: SimulationInput,
  applyIncrease: boolean = false
): Array<{ year: number; balance: number }> => {
  const {
    currentAge,
    retirementAge,
    contributionPct,
    allocationMix,
    currentSalary = 85000,
    existingSavings = 15000,
    annualIncreasePct = 0,
    expectedReturnRate,
    salaryGrowthRate = DEFAULT_SALARY_GROWTH,
  } = input;

  const yearsToRetirement = retirementAge - currentAge;
  const expectedReturn = expectedReturnRate ?? EXPECTED_RETURNS[allocationMix];
  const series: Array<{ year: number; balance: number }> = [];

  let balance = existingSavings;
  let currentYearSalary = currentSalary;
  let currentContributionPct = contributionPct;

  const currentYear = new Date().getFullYear();

  for (let year = 0; year <= yearsToRetirement; year++) {
    // Calculate annual contribution
    const employeeContribution = currentYearSalary * (currentContributionPct / 100);
    
    // Employer match: 100% match up to 6% of salary
    const employerMatch = Math.min(
      currentYearSalary * EMPLOYER_MATCH_RATE,
      employeeContribution // Match only up to contribution amount
    );
    
    const totalAnnualContribution = employeeContribution + employerMatch;

    // Apply return and add contribution
    balance = balance * (1 + expectedReturn) + totalAnnualContribution;

    // Store data point
    series.push({
      year: currentYear + year,
      balance: Math.round(balance),
    });

    // Salary growth for next year
    currentYearSalary = currentYearSalary * (1 + salaryGrowthRate);

    // Apply annual increase to contribution percentage if enabled
    if (applyIncrease && annualIncreasePct > 0 && year < yearsToRetirement) {
      currentContributionPct = Math.min(100, currentContributionPct + annualIncreasePct);
    }
  }

  return series;
};

export const useSimulation = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const simulate = async (input: SimulationInput): Promise<SimulationResult> => {
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const {
        currentAge,
        retirementAge,
        contributionPct,
        allocationMix,
        currentSalary = 85000,
        existingSavings = 15000,
        annualIncreasePct = 0,
        expectedReturnRate,
        salaryGrowthRate = DEFAULT_SALARY_GROWTH,
      } = input;

      const yearsToRetirement = retirementAge - currentAge;
      const expectedReturn = expectedReturnRate ?? EXPECTED_RETURNS[allocationMix];

      // Calculate base series (no annual increase)
      const baseSeries = calculateProjectionSeries(input, false);
      const projectedBalanceBase = baseSeries[baseSeries.length - 1]?.balance || 0;

      // Calculate increase series (with annual increase) if annualIncreasePct > 0
      let increaseSeries: Array<{ year: number; balance: number }> | null = null;
      let projectedBalanceIncreased: number | null = null;

      if (annualIncreasePct > 0) {
        increaseSeries = calculateProjectionSeries(input, true);
        projectedBalanceIncreased = increaseSeries[increaseSeries.length - 1]?.balance || null;
      }

      // Calculate retirement income (4% withdrawal rule) using base projection
      const annualWithdrawal = projectedBalanceBase * WITHDRAWAL_RATE;
      const monthlyIncome = annualWithdrawal / 12;

      // Replacement rate (percentage of final salary)
      const finalSalary = currentSalary * Math.pow(1 + salaryGrowthRate, yearsToRetirement);
      const replacementRate = (annualWithdrawal / finalSalary) * 100;

      // Readiness delta (improvement from baseline)
      const baselineReplacementRate = 60; // Assume baseline is 60%
      const readinessDelta = replacementRate - baselineReplacementRate;

      const simulationResult: SimulationResult = {
        projectedBalance: projectedBalanceBase,
        monthlyIncome,
        replacementRate,
        readinessDelta,
        baseSeries,
        increaseSeries,
        projectedBalanceBase,
        projectedBalanceIncreased,
      };

      setResult(simulationResult);
      setLoading(false);
      return simulationResult;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  return {
    simulate,
    loading,
    result,
  };
};
