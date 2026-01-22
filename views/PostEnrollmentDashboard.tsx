import React, { useState, useEffect } from 'react';
import { getDashboardData, DashboardData } from '../api/dashboard';
import { projectRetirement } from '../lib/retirementCalculator';
import { GridContainer } from '../components/ui/GridContainer';
import { PlanCards } from '../components/dashboard/PlanCards';
import { RetirementSimulatorCard } from '../components/RetirementSimulatorCard';
import { ReturnChart } from '../components/dashboard/ReturnChart';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { LearningCards } from '../components/dashboard/LearningCards';
import { RiskMeter } from '../components/dashboard/RiskMeter';
import { ContributionHealth } from '../components/dashboard/ContributionHealth';
import { GoalProgress } from '../components/dashboard/GoalProgress';
import { AiAdvisorPanel } from '../components/dashboard/AiAdvisorPanel';

export const PostEnrollmentDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const dashboardData = await getDashboardData();
      setData(dashboardData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F4F7FA] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A2B6B] mx-auto mb-4"></div>
          <div className="text-[#6B7280]">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  // Calculate projections
  const projection = projectRetirement({
    currentAge: data.user.age,
    retirementAge: data.user.retirementAge,
    currentBalance: data.user.currentBalance,
    salary: data.user.salary,
    contributionPct: data.metrics.contributionRate,
    expectedReturnRate: 0.06,
  });

  const totalBalance = data.plans.reduce((sum, plan) => sum + plan.totalBalance, 0);
  const vestedBalance = data.plans.reduce((sum, plan) => sum + plan.vestedBalance, 0);

  // Get returns from first plan for the chart
  const returns = data.plans[0]?.returns || { '5Y': [], '1Y': [], '6M': [] };

  return (
    <div className="min-h-screen bg-[#F4F7FA] font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden pb-24">
      {/* Ambient Background Gradient */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-100/40 blur-[150px]" />
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[60%] rounded-full bg-teal-50/50 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-purple-50/30 blur-[100px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      <div className="relative z-10 py-8">
        <GridContainer>
          
          {/* ROW 1 — HERO */}
          <div className="col-span-1 sm:col-span-12">
            <div className="w-full relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-blue-50/80 via-white/80 to-teal-50/80 backdrop-blur-xl border border-white/60 p-4 sm:p-6 lg:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.08)]">
              <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/30 via-transparent to-transparent opacity-50 pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-end lg:items-center gap-4 sm:gap-6 lg:gap-8">
                <div className="flex flex-col gap-2 w-full lg:w-auto">
                  <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
                    Hello, {data.user.firstName}! <span className="text-gray-400 font-normal hidden sm:inline">How have you been?</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium mb-2">Here's your updated retirement progress.</p>
                  
                  <div className="flex flex-col sm:flex-row items-start sm:items-baseline gap-4 sm:gap-6 mt-2">
                    <div className="flex flex-col">
                      <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
                        ${totalBalance.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Total Balance</span>
                    </div>
                    <div className="flex flex-col border-l-0 sm:border-l-2 border-gray-100 pl-0 sm:pl-6">
                      <span className="text-2xl sm:text-3xl font-bold text-gray-600">
                        ${vestedBalance.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Total Vested Balance</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-3 sm:gap-5 w-full lg:w-auto">
                  <div className="px-3 sm:px-4 py-2 bg-white/60 rounded-full border border-blue-100 flex items-center gap-2 shadow-sm backdrop-blur-md w-full sm:w-auto">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse flex-shrink-0"></div>
                    <span className="text-xs font-semibold text-blue-800 truncate">
                      AI Insight: You're {data.metrics.readinessScore}% on track for retirement.
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap justify-start sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                    <button 
                      onClick={() => console.log('Improve contribution')}
                      className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all text-xs sm:text-sm font-semibold text-gray-700 group hover:-translate-y-0.5 w-full sm:w-auto"
                    >
                      <svg className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                      <span className="hidden sm:inline">Improve Contribution</span>
                      <span className="sm:hidden">Improve</span>
                    </button>
                    <button 
                      onClick={() => console.log('Optimize investments')}
                      className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all text-xs sm:text-sm font-semibold text-gray-700 group hover:-translate-y-0.5 w-full sm:w-auto"
                    >
                      <svg className="w-4 h-4 text-teal-500 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <span className="hidden sm:inline">Optimize Investments</span>
                      <span className="sm:hidden">Optimize</span>
                    </button>
                    <button 
                      onClick={() => console.log('View statement')}
                      className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all text-xs sm:text-sm font-semibold text-gray-700 group hover:-translate-y-0.5 w-full sm:w-auto"
                    >
                      <svg className="w-4 h-4 text-purple-500 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="hidden sm:inline">View Statement</span>
                      <span className="sm:hidden">Statement</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 2 — USER PLANS */}
          <div className="col-span-1 sm:col-span-12">
            <PlanCards
              plans={data.plans}
              onViewDetails={(planId) => console.log('View plan details:', planId)}
            />
          </div>

          {/* ROW 3 — MAIN METRIC ROW */}
          <div className="col-span-1 sm:col-span-12 lg:col-span-8">
            <ReturnChart returns={returns} />
          </div>
          <div className="col-span-1 sm:col-span-12 lg:col-span-4">
            <RetirementSimulatorCard 
              isLocked={false}
              onUnlock={() => console.log('Unlock simulator')}
              currentAge={data.user.age}
              retirementAge={data.user.retirementAge}
              salary={data.user.salary}
              savings={data.user.currentBalance}
              contributionPct={data.metrics.contributionRate}
            />
          </div>

          {/* ROW 4 — REARRANGED ROW */}
          <div className="col-span-1 sm:col-span-12 lg:col-span-8">
            <RecentTransactions
              transactions={data.recentTransactions as any}
              onViewAll={() => console.log('View all transactions')}
            />
          </div>
          <div className="col-span-1 sm:col-span-12 lg:col-span-4">
            <LearningCards
              resources={data.learningResources}
              onSave={(id) => console.log('Save resource:', id)}
              onComplete={(id) => console.log('Complete resource:', id)}
            />
          </div>

          {/* ROW 5 — SECONDARY WIDGETS */}
          <div className="col-span-1 sm:col-span-12 md:col-span-6 lg:col-span-4">
            <RiskMeter
              riskLevel={data.user.riskProfile as 'conservative' | 'moderate' | 'aggressive'}
              onEditPreferences={() => console.log('Edit preferences')}
            />
          </div>
          <div className="col-span-1 sm:col-span-12 md:col-span-6 lg:col-span-4">
            <ContributionHealth
              contributionRate={data.metrics.contributionRate}
              peerAverage={data.metrics.peerAverage}
              onOptimize={() => console.log('Optimize contribution')}
            />
          </div>
          <div className="col-span-1 sm:col-span-12 md:col-span-12 lg:col-span-4">
            <GoalProgress
              replacementRate={projection.replacementRate}
              targetRate={80}
              projectedIncome={projection.projectedAnnualIncome}
              targetIncome={data.goals.targetRetirementIncome}
            />
          </div>

        </GridContainer>
      </div>

      {/* Floating AI Advisor Panel - Absolutely Positioned */}
      <AiAdvisorPanel onSimulate={(prompt) => console.log('Simulate:', prompt)} />
    </div>
  );
};

export default PostEnrollmentDashboard;
