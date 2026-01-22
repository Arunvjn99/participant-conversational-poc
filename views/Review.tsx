import React from 'react';
import { 
  CheckCircle, Sparkles, Info, Edit3, ArrowRight
} from 'lucide-react';
import { Button, Card } from '../components/UIComponents';
import { UserState, AppStep } from '../types';

interface ReviewProps {
  userState: UserState;
  onConfirm: () => void;
  onEdit: (step: AppStep) => void;
}

export const Review: React.FC<ReviewProps> = ({ userState, onConfirm, onEdit }) => {
  // Calculate retirement readiness percentage (mock calculation)
  const readinessPercentage = 50; // Based on Figma design showing 50%
  
  // Calculate funding plan metrics
  const expectedIncome = 20000;
  const allIncome = 10000;
  const shortfall = expectedIncome - allIncome;

  // Get selected plan details
  const selectedPlan = userState.selectedPlanId ? {
    name: '401(K) Company Plan High Returns',
    planId: '124542',
    type: '401(K)'
  } : null;

  // Get investor profile
  const investorProfile = userState.profile.riskTolerance || 'Moderate';
  const investorProfileLabel = investorProfile === 'AI' ? 'Moderate' : investorProfile;

  // Calculate contribution breakdown
  const contributionRate = userState.contributionRate || 5;
  const pretaxRate = contributionRate;
  const afterTaxRate = contributionRate;
  const rothRate = contributionRate;

  // Auto increase details
  const autoIncreasePeriod = 'Calendar year';
  const autoIncreaseLimit = 5;

  // Investment allocation
  const investments = userState.investments.filter(f => f.allocation > 0);
  const hasAutoRebalance = true;

  // Donut chart segments for retirement goal - showing 50% reached
  // We'll create a custom donut chart for this specific design
  const donutSize = 200;
  const donutStrokeWidth = 30;
  const donutRadius = (donutSize - donutStrokeWidth) / 2;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const reachedPercentage = 50;
  const reachedArcLength = (reachedPercentage / 100) * donutCircumference;
  const remainingArcLength = donutCircumference - reachedArcLength;

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8 space-y-8 animate-in fade-in duration-500 pb-24">
      
      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT PANEL: Plan Enrollment Stepper (3 cols) */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Plan Enrollment</h2>
            
            <div className="space-y-6">
              {/* Step 1: Contribution Election - COMPLETED */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <CheckCircle className="text-white" size={18} />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-blue-600 uppercase mb-1">Completed</div>
                  <div className="font-semibold text-gray-900 mb-1">1. Contribution Election</div>
                  <div className="text-sm text-gray-500">
                    Specify the amount to contribute to the plan
                  </div>
                </div>
              </div>

              {/* Step 2: Auto Increase - COMPLETED */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <CheckCircle className="text-white" size={18} />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-blue-600 uppercase mb-1">Completed</div>
                  <div className="font-semibold text-gray-900 mb-1">2. Auto Increase</div>
                  <div className="text-sm text-gray-500">
                    Choose Auto Increase to boost your savings
                  </div>
                </div>
              </div>

              {/* Step 3: Investment Election - COMPLETED */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <CheckCircle className="text-white" size={18} />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-blue-600 uppercase mb-1">Completed</div>
                  <div className="font-semibold text-gray-900 mb-1">3. Investment Election</div>
                  <div className="text-sm text-gray-500">
                    Choose the investments and its allocation percentages
                  </div>
                </div>
              </div>

              {/* Step 4: Review - IN-PROGRESS */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">4</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-blue-600 uppercase mb-1">In-Progress</div>
                  <div className="font-semibold text-gray-900 mb-1">4. Review</div>
                  <div className="text-sm text-gray-500">
                    Review your elections before enrolling into the plan
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* MIDDLE PANEL: Retirement Goal Simulator (5 cols) */}
        <div className="lg:col-span-5">
          <Card className="bg-gradient-to-br from-[#FFF5F5] via-[#FFE5E5] to-[#FFE5D9] border-pink-100">
            <div className="flex items-center gap-2 mb-6">
              <h2 className="text-lg font-bold text-gray-900">Your Retirement Goal Simulator</h2>
              {/* Rocking chair icon */}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-600">
                <path d="M5 18h14M5 18l-2-2M5 18l-2 2M19 18l2-2M19 18l2 2M12 8v10M8 12h8" />
                <circle cx="7" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
              </svg>
            </div>

            {/* Donut Chart Section */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-4">
                <svg width={donutSize} height={donutSize} className="transform -rotate-90">
                  {/* Background circle (full circle, gray) */}
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth={donutStrokeWidth}
                  />
                  {/* Reached portion (red, 50% of circle) */}
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={donutStrokeWidth}
                    strokeDasharray={`${reachedArcLength} ${donutCircumference}`}
                    strokeDashoffset={0}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-gray-900">{readinessPercentage}%</div>
                  <div className="text-sm text-gray-600 mt-1">Reached</div>
                </div>
              </div>
              <p className="text-lg font-semibold text-gray-900 text-center">
                {readinessPercentage}% of your retirement goal is achieved.
              </p>
              <Button 
                variant="primary" 
                size="sm" 
                className="mt-4"
                icon={Sparkles}
              >
                Optimize your score
              </Button>
            </div>

            {/* Funding Plan Report */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-gray-900">Your Funding Plan Report</h3>
                <button className="text-sm text-blue-600 font-medium hover:underline">
                  View Details <ArrowRight className="inline ml-1" size={14} />
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Expected</div>
                  <div className="text-lg font-bold text-gray-900">${expectedIncome.toLocaleString()}</div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                    All income
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  </div>
                  <div className="text-lg font-bold text-gray-900">${allIncome.toLocaleString()}</div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                    Shortfall
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  </div>
                  <div className="text-lg font-bold text-gray-900">${shortfall.toLocaleString()}</div>
                </div>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed">
                *Not guaranteed results It's just a simulation For more details{' '}
                <button className="text-blue-600 hover:underline">Read more</button>
              </p>
            </div>
          </Card>
        </div>

        {/* RIGHT PANEL: Summary (4 cols) */}
        <div className="lg:col-span-4">
          <Card>
            <h2 className="text-lg font-bold text-gray-900 mb-6">Summary</h2>

            {/* Investor Profile Banner */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                {/* Gauge/Progress icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-orange-600">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="font-semibold text-gray-900">
                You are a {investorProfileLabel} Investor
              </div>
            </div>

            {/* Plan Details */}
            <div className="mb-6">
              <div className="text-sm font-semibold text-gray-900 mb-2">
                {selectedPlan?.name || '401(K) Company Plan High Returns'}
              </div>
              <div className="text-xs text-gray-500">
                Plan ID {selectedPlan?.planId || '124542'} • Type {selectedPlan?.type || '401(K)'}
              </div>
            </div>

            {/* Contribution Election */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Contribution Election</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Pretax</span>
                  <span className="font-semibold text-gray-900">{pretaxRate}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">AfterTax</span>
                  <span className="font-semibold text-gray-900">{afterTaxRate}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Roth</span>
                  <span className="font-semibold text-gray-900">{rothRate}%</span>
                </div>
              </div>
            </div>

            {/* Auto Increase */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Auto increase for your selected sources
              </h3>
              <div className="space-y-2 text-sm">
                <div className="text-gray-600">
                  Period of increase <span className="font-semibold text-gray-900">{autoIncreasePeriod}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-gray-600">Pre Tax</span>
                    <Info size={14} className="text-gray-400" />
                  </div>
                  <span className="font-semibold text-gray-900">
                    {pretaxRate}% (Limit upto {autoIncreaseLimit}%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-gray-600">After Tax</span>
                    <Info size={14} className="text-gray-400" />
                  </div>
                  <span className="font-semibold text-gray-900">
                    {afterTaxRate}% (Limit upto {autoIncreaseLimit}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Investments */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-gray-900">Investments</h3>
                <button className="text-xs text-blue-600 font-medium hover:underline">
                  Breakdown <ArrowRight className="inline ml-1" size={12} />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-gray-600">Auto Rebalance</span>
                    <Info size={14} className="text-gray-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="font-semibold text-green-600">Enabled</span>
                  </div>
                </div>
                {investments.map((inv, idx) => (
                  <div key={inv.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">+ {inv.name}</span>
                    <span className="font-semibold text-gray-900">{inv.allocation}%</span>
                  </div>
                ))}
                {investments.length === 0 && (
                  <>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">+ Pre-tax</span>
                      <span className="font-semibold text-gray-900">100%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">+ After tax</span>
                      <span className="font-semibold text-gray-900">100%</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
        <Button 
          variant="outline" 
          onClick={() => onEdit(AppStep.CONTRIBUTION)}
        >
          Cancel
        </Button>
        <Button 
          variant="primary" 
          onClick={onConfirm}
          icon={ArrowRight}
        >
          Enroll
        </Button>
      </div>
    </div>
  );
};
