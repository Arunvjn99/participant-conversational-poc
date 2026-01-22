import React from 'react';
import ReactDOM from 'react-dom/client';
import { Review } from './views/Review';
import { UserState, AppStep } from './types';
import './index.css';

// Mock user state for standalone review page
const mockUserState: UserState = {
  isLoggedIn: true,
  name: 'Margot Robbie',
  profile: {
    currentAge: 30,
    retirementAge: 65,
    annualSalary: 85000,
    salaryGrowth: 3,
    existingSavings: 15000,
    otherSavings: 5000,
    riskTolerance: 'Moderate',
    desiredRetirementIncome: 6000,
    isIncomeGoalAutomated: true,
  },
  selectedPlanId: 'p1',
  contributionRate: 5,
  autoIncrease: true,
  autoIncreaseStep: 5,
  autoIncreaseCap: 15,
  autoIncreaseStartYear: 2025,
  investments: [
    {
      id: 'f1',
      name: 'Vanguard Total Stock',
      ticker: 'VTI',
      family: 'Vanguard',
      assetClass: 'Equity',
      type: 'Equity',
      sourceType: 'Plan',
      expenseRatio: 0.03,
      riskLevel: 8,
      allocation: 60,
      returns: [10, 12, 15, 14, 18, 22],
    },
    {
      id: 'f2',
      name: 'Vanguard Total Bond',
      ticker: 'BND',
      family: 'Vanguard',
      assetClass: 'Fixed Income',
      type: 'Bond',
      sourceType: 'Plan',
      expenseRatio: 0.05,
      riskLevel: 3,
      allocation: 40,
      returns: [2, 3, 2.5, 3, 3.5, 4],
    },
  ],
  step: AppStep.REVIEW,
};

const handleConfirm = () => {
  console.log('Enrollment confirmed!');
  alert('Enrollment confirmed! (This is a demo)');
};

const handleEdit = (step: AppStep) => {
  console.log('Edit step:', step);
  alert(`Would navigate to step: ${step} (This is a demo)`);
};

const rootElement = document.getElementById('review-root');
if (!rootElement) {
  throw new Error("Could not find review-root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <div className="min-h-screen bg-gray-50">
      <Review 
        userState={mockUserState}
        onConfirm={handleConfirm}
        onEdit={handleEdit}
      />
    </div>
  </React.StrictMode>
);
