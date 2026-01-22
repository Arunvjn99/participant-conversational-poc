/**
 * Mock data for dashboard components
 */

export const mockTransactions = [
  {
    id: '1',
    date: '2024-08-15',
    type: 'contribution' as const,
    amount: 500,
    source: 'Payroll',
  },
  {
    id: '2',
    date: '2024-08-15',
    type: 'match' as const,
    amount: 500,
    source: 'Employer Match',
  },
  {
    id: '3',
    date: '2024-08-01',
    type: 'contribution' as const,
    amount: 500,
    source: 'Payroll',
  },
  {
    id: '4',
    date: '2024-08-01',
    type: 'match' as const,
    amount: 500,
    source: 'Employer Match',
  },
  {
    id: '5',
    date: '2024-07-15',
    type: 'transfer' as const,
    amount: 2000,
    source: 'Rollover',
  },
  {
    id: '6',
    date: '2024-07-01',
    type: 'contribution' as const,
    amount: 500,
    source: 'Payroll',
  },
];

export const mockPerformance = {
  ytd: 8.2,
  oneYear: 12.5,
  threeYear: 10.8,
  annualized: 10.3,
  sparkline: [
    { date: '2024-01', value: 10000 },
    { date: '2024-02', value: 10200 },
    { date: '2024-03', value: 10150 },
    { date: '2024-04', value: 10500 },
    { date: '2024-05', value: 10800 },
    { date: '2024-06', value: 11200 },
    { date: '2024-07', value: 11500 },
    { date: '2024-08', value: 11800 },
  ],
  netOfFees: 0.15,
  contributions: 12000,
};

export const mockBenchmarks = {
  percentile: 62,
  medianContribution: 6.5,
  userContribution: 8.0,
  medianBalance: 45000,
  userBalance: 52000,
};

export const mockLessons = [
  {
    id: '1',
    title: 'Understanding 401(k) Basics',
    type: 'video' as const,
    length: '5 min',
    difficulty: 'beginner' as const,
    thumbnail: undefined,
  },
  {
    id: '2',
    title: 'Roth vs Traditional: Which is Right?',
    type: 'article' as const,
    length: '8 min',
    difficulty: 'intermediate' as const,
    thumbnail: undefined,
  },
  {
    id: '3',
    title: 'Asset Allocation Guide',
    type: 'checklist' as const,
    length: '10 min',
    difficulty: 'advanced' as const,
    thumbnail: undefined,
  },
  {
    id: '4',
    title: 'Maximizing Employer Match',
    type: 'video' as const,
    length: '4 min',
    difficulty: 'beginner' as const,
    thumbnail: undefined,
  },
];

export const mockInsights = [
  {
    id: '1',
    title: 'Increase contribution by 2%',
    confidence: 92,
    rationale: 'Based on your age and salary, increasing contribution will significantly improve retirement readiness',
    delta: { balance: 450000, income: 1200, readiness: 8 },
    impact: 'high' as const,
  },
  {
    id: '2',
    title: 'Consolidate previous 401(k)',
    confidence: 88,
    rationale: 'You have $15,000 in a previous employer plan that could be rolled over',
    delta: { balance: 15000, fees: -120 },
    impact: 'medium' as const,
  },
  {
    id: '3',
    title: 'Rebalance to target allocation',
    confidence: 75,
    rationale: 'Your current allocation has drifted 5% from target',
    delta: { risk: -2, return: 0.3 },
    impact: 'medium' as const,
  },
];

export const mockNudges = [
  {
    id: '1',
    title: 'Increase contribution by 1%',
    description: 'Boost your retirement savings with minimal impact on take-home pay',
    urgency: 'medium' as const,
    impact: '+$45,000 projected balance',
  },
  {
    id: '2',
    title: 'Consolidate previous 401(k)',
    description: 'You have $15,000 in a previous employer plan',
    urgency: 'high' as const,
    impact: 'Simplify portfolio, reduce fees',
  },
];

export const mockMilestones = [
  {
    id: '1',
    type: 'vesting' as const,
    title: '20% Vested',
    date: '2025-01-01',
    progress: 20,
    completed: true,
  },
  {
    id: '2',
    type: 'badge' as const,
    title: 'First Contribution',
    date: '2024-08-01',
    completed: true,
  },
  {
    id: '3',
    type: 'goal' as const,
    title: '100% Vested',
    date: '2028-01-01',
    progress: 20,
    completed: false,
  },
];

export const mockUserProfile = {
  currentAge: 30,
  retirementAge: 65,
  salary: 85000,
  savings: 15000,
  contributionRate: 6,
  riskProfile: 'Moderate',
  currentBalance: 14250,
};

export const mockDashboardMetrics = {
  readinessScore: 72,
  projectedBalance: 1250000,
  monthlyIncome: 4200,
  replacementRate: 59,
  goalProgress: 72,
};

// Demo wizard answers for testing
export const demoWizardAnswers = {
  currentAge: 30,
  retirementAge: 65,
  salary: 85000,
  savings: 15000,
  contributionPct: 6,
  allocationMix: 'Balanced',
};

// Sample simulated output for unlocked preview
export const sampleSimulatedOutput = {
  readinessScore: 72,
  projectedBalance: 1250000,
  monthlyIncome: 4200,
  annualIncome: 50400,
  contributionPct: 6,
  planName: 'Balanced',
};

// Hero image URLs - retirement-themed stock images
export const heroImageUrls = {
  youngCouple: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&h=600&fit=crop',
  happyFamily: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&h=600&fit=crop',
  youngProfessional: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=600&fit=crop',
  retirementCouple: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&h=600&fit=crop',
};

