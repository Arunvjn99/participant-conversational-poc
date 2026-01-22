/**
 * API hooks for dashboard data fetching
 * All functions return mock data - replace with real API calls
 */

import {
  mockTransactions,
  mockPerformance,
  mockBenchmarks,
  mockLessons,
  mockInsights,
} from '../utils/mock';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://api.example.com';

interface ApiResponse<T> {
  data: T;
  error?: string;
}

export const getPerformance = async (accountId: string): Promise<ApiResponse<any>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/account/${accountId}/performance`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: mockPerformance });
    }, 300);
  });
};

export const getTransactions = async (
  accountId: string,
  params?: { type?: string; startDate?: string; endDate?: string }
): Promise<ApiResponse<any[]>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/account/${accountId}/transactions`);
  return new Promise((resolve) => {
    setTimeout(() => {
      let transactions = [...mockTransactions];
      if (params?.type && params.type !== 'all') {
        transactions = transactions.filter(t => t.type === params.type);
      }
      resolve({ data: transactions });
    }, 200);
  });
};

export const getBenchmarks = async (userId: string): Promise<ApiResponse<any>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/benchmarks/user/${userId}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: mockBenchmarks });
    }, 300);
  });
};

export const getLessons = async (): Promise<ApiResponse<any[]>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/learning/lessons`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: mockLessons });
    }, 200);
  });
};

export const getAIInsights = async (context: any): Promise<ApiResponse<any[]>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/ai/insights`, { method: 'POST', body: JSON.stringify(context) });
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: mockInsights });
    }, 500);
  });
};

export const postLearningComplete = async (userId: string, lessonId: string): Promise<ApiResponse<any>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/user/learning/complete`, { method: 'POST', body: JSON.stringify({ userId, lessonId }) });
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: { success: true, streak: 3 } });
    }, 300);
  });
};

export const postSimulate = async (payload: {
  contributionRate: number;
  investmentMix: string;
  currentAge: number;
  retirementAge: number;
  salary: number;
  existingSavings: number;
}): Promise<ApiResponse<any>> => {
  // Replace with: const response = await fetch(`${API_BASE_URL}/api/simulate`, { method: 'POST', body: JSON.stringify(payload) });
  return new Promise((resolve) => {
    setTimeout(() => {
      // Deterministic calculation
      const yearsToRetirement = payload.retirementAge - payload.currentAge;
      const annualContribution = payload.salary * (payload.contributionRate / 100);
      const employerMatch = payload.salary * 0.06;
      const totalAnnual = annualContribution + employerMatch;
      
      const returnRate = payload.investmentMix === 'Aggressive' ? 0.09 : 
                        payload.investmentMix === 'Balanced' ? 0.07 : 0.05;
      
      let balance = payload.existingSavings;
      for (let i = 0; i < yearsToRetirement; i++) {
        balance = balance * (1 + returnRate) + totalAnnual;
      }
      
      const monthlyIncome = balance * 0.04 / 12;
      const replacementRate = (monthlyIncome * 12) / payload.salary * 100;
      const readinessScore = Math.min(100, Math.round((replacementRate / 80) * 100));
      
      resolve({
        data: {
          projectedBalance: balance,
          monthlyIncome,
          replacementRate,
          readinessScore,
          returnRate: returnRate * 100,
        },
      });
    }, 400);
  });
};
