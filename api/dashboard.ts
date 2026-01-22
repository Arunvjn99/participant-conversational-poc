/**
 * Dashboard API Helper
 * Client-side mocks for dashboard data and simulation endpoints
 */

// Import sample data - in production, replace with API call
import sampleDataRaw from '../data/sample/dashboard.sample.json';
const sampleData = sampleDataRaw as any;
import { projectRetirement, RetirementInputs } from '../lib/retirementCalculator';

export interface DashboardData {
  user: {
    firstName: string;
    lastName: string;
    age: number;
    retirementAge: number;
    salary: number;
    currentBalance: number;
    vestedBalance: number;
    riskProfile: string;
    contributionPct?: number;
  };
  plans: Array<{
    id: string;
    name: string;
    type: string;
    totalBalance: number;
    vestedBalance: number;
    contributionPct: number;
    employerMatch: string;
    returns: {
      '5Y'?: number[];
      '1Y'?: number[];
      '6M'?: number[];
    };
  }>;
  recentTransactions: Array<{
    id: string;
    date: string;
    type: 'credit' | 'debit';
    merchant: string;
    category: string;
    amount: number;
    runningBalance: number;
    plan?: string;
  }>;
  learningResources: Array<{
    id: string;
    title: string;
    duration: string;
    thumbnail: string;
    type: 'article' | 'video';
    summary?: string;
  }>;
  goals: {
    targetRetirementIncome: number;
    projectedRetirementIncome: number;
    replacementRate: number;
    socialSecurityEstimate: number;
    otherIncome: number;
  };
  metrics: {
    readinessScore: number;
    contributionRate: number;
    peerAverage: number;
    allocationDrift: number;
    feesAnnual: number;
    emergencyFundMonths: number;
    beneficiaryStatus: string;
  };
  aiDigest: {
    month: string;
    highlights: string[];
  };
}

export interface SimulationRequest {
  contributionPct: number;
  equityPct: number;
}

export interface SimulationResponse {
  projectedBalance: number;
  projectedAnnualIncome: number;
  replacementRate: number;
  gap: number;
}

/**
 * GET /api/dashboard
 * Returns sample dashboard data
 * Alias: getDashboard
 */
export async function getDashboard(): Promise<DashboardData> {
  return getDashboardData();
}

export async function getDashboardData(): Promise<DashboardData> {
  // In production, this would be: return fetch('/api/dashboard').then(r => r.json());
  return Promise.resolve(sampleData as DashboardData);
}

/**
 * POST /api/simulate
 * Accepts simulation parameters and returns projection
 * Alias: simulateScenario
 */
export async function simulateScenario(
  request: SimulationRequest
): Promise<SimulationResponse> {
  return simulateRetirement(request);
}

export async function simulateRetirement(
  request: SimulationRequest
): Promise<SimulationResponse> {
  // In production, this would be: return fetch('/api/simulate', { method: 'POST', body: JSON.stringify(request) }).then(r => r.json());
  
  const user = sampleData.user;
  const expectedReturnRate = 0.06 + (request.equityPct - 60) * 0.001; // Adjust based on equity %

  const inputs: RetirementInputs = {
    currentAge: user.age,
    retirementAge: user.retirementAge,
    currentBalance: user.currentBalance,
    salary: user.salary,
    contributionPct: request.contributionPct,
    expectedReturnRate,
  };

  const projection = projectRetirement(inputs);
  const targetIncome = sampleData.goals.targetRetirementIncome;
  const gap = Math.max(0, targetIncome - projection.projectedAnnualIncome);

  return Promise.resolve({
    projectedBalance: projection.projectedBalance,
    projectedAnnualIncome: projection.projectedAnnualIncome,
    replacementRate: projection.replacementRate,
    gap,
  });
}

