import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { Review } from './views/Review';
import { AppStep, InvestmentFund, UserProfile, UserState } from './types';

// Minimal mock data to render the Review screen standalone
const mockProfile: UserProfile = {
  currentAge: 35,
  retirementAge: 65,
  annualSalary: 85000,
  salaryGrowth: 3,
  existingSavings: 15000,
  otherSavings: 5000,
  riskTolerance: 'Moderate',
  desiredRetirementIncome: 6000,
  isIncomeGoalAutomated: true,
};

const mockInvestments: InvestmentFund[] = [
  { id: 'f1', name: 'Pre-tax', ticker: 'PRE', family: 'Plan', assetClass: 'Equity', type: 'Equity', sourceType: 'Plan', expenseRatio: 0.05, riskLevel: 5, allocation: 100, returns: [] },
  { id: 'f2', name: 'After tax', ticker: 'AFT', family: 'Plan', assetClass: 'Fixed Income', type: 'Bond', sourceType: 'Plan', expenseRatio: 0.03, riskLevel: 3, allocation: 100, returns: [] },
];

const mockState: UserState = {
  isLoggedIn: true,
  name: 'Margot Robbie',
  profile: mockProfile,
  selectedPlanId: 'p1',
  contributionRate: 5,
  autoIncrease: true,
  autoIncreaseStep: 1,
  autoIncreaseCap: 5,
  autoIncreaseStartYear: 2025,
  investments: mockInvestments,
  step: AppStep.REVIEW,
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Review
      userState={mockState}
      onConfirm={() => console.log('Confirm Enrollment')}
      onEdit={(step) => console.log('Edit step', step)}
    />
  </React.StrictMode>
);













