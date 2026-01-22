import React, { useState, useEffect } from 'react';
import { HeroReadinessCard } from '../components/HeroReadinessCard';
import { RateOfReturnTile } from '../components/RateOfReturnTile';
import { RecentTransactions } from '../components/RecentTransactions';
import { LearningCarousel } from '../components/LearningCarousel';
import { AiInsightPanel } from '../components/AiInsightPanel';
import { NextBestActionCard } from '../components/NextBestActionCard';
import { PeerBenchmark } from '../components/PeerBenchmark';
import { MilestonesCard } from '../components/MilestonesCard';
import { GoalSimulatorModal } from '../components/GoalSimulatorModal';
import { RetirementSimulatorCard } from '../components/RetirementSimulatorCard';
import { AdvantageTilesGrid } from '../components/AdvantageTilesGrid';
import { getPerformance, getTransactions, getLessons } from '../hooks/useApi';
import { useAuthEnrolled } from '../hooks/useAuthEnrolled';
import { TrendingUp, Building2, Target } from 'lucide-react';
import type { AIContext } from '../services/ai';
import type { UserProfile } from '../types';
import {
  mockDashboardMetrics,
  mockNudges,
  mockMilestones,
} from '../utils/mock';

interface DashboardProps {
  userProfile?: UserProfile;
  contributionRate?: number;
  currentBalance?: number;
  userId?: string;
  accountId?: string;
  onEnroll?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  userProfile: propUserProfile,
  contributionRate: propContributionRate,
  currentBalance: propCurrentBalance,
  userId: propUserId,
  accountId: propAccountId,
  onEnroll,
}) => {
  const [performance, setPerformance] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [showSimulator, setShowSimulator] = useState(false);
  const isEnrolled = useAuthEnrolled();

  // Use props or fallback to mock data
  const userProfile = propUserProfile || {
    currentAge: 30,
    retirementAge: 65,
    annualSalary: 85000,
    existingSavings: 15000,
    contributionRate: 6,
    riskTolerance: 'Moderate',
  };
  const contributionRate = propContributionRate || userProfile.contributionRate || 6;
  const currentBalance = propCurrentBalance || 14250;
  const userId = propUserId || 'user-123';
  const accountId = propAccountId || 'account-123';

  useEffect(() => {
    loadData();
    
    // Listen for AI simulation updates
    const handleSimulationUpdate = (event: CustomEvent) => {
      const simulationData = event.detail;
      console.log('Dashboard received AI simulation update:', simulationData);
      // You can update Dashboard state here if needed
      // For example, update charts or refresh data
    };
    
    // Listen for insight saves
    const handleInsightSaved = (event: CustomEvent) => {
      const insight = event.detail;
      console.log('Dashboard received new insight:', insight);
      // Refresh insights panel if needed
    };
    
    window.addEventListener('aiSimulationUpdate', handleSimulationUpdate as EventListener);
    window.addEventListener('insightSaved', handleInsightSaved as EventListener);
    
    return () => {
      window.removeEventListener('aiSimulationUpdate', handleSimulationUpdate as EventListener);
      window.removeEventListener('insightSaved', handleInsightSaved as EventListener);
    };
  }, []);

  const loadData = async () => {
    try {
      const [perfResponse, transResponse, lessonsResponse] = await Promise.all([
        getPerformance(accountId),
        getTransactions(accountId),
        getLessons(),
      ]);
      setPerformance(perfResponse.data);
      setTransactions(transResponse.data);
      setLessons(lessonsResponse.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const handleEnroll = () => {
    // Toggle enrollment in localStorage for demo
    localStorage.setItem('isEnrolled', 'true');
    if (onEnroll) {
      onEnroll();
    } else {
      // Reload page to reflect enrollment status
      window.location.reload();
    }
  };

  const handleNavigateToLearning = () => {
    // Scroll to learning section
    const learningSection = document.getElementById('learning-section');
    learningSection?.scrollIntoView({ behavior: 'smooth' });
  };

  // Nudges with icons
  const nudges = mockNudges.map((nudge, index) => ({
    ...nudge,
    action: () => {
      console.log('Nudge action:', nudge.id);
    },
    icon: index === 0 ? (
      <TrendingUp className="text-[#0A2B6B]" size={20} />
    ) : (
      <Building2 className="text-[#0A2B6B]" size={20} />
    ),
  }));

  // Milestones with icons
  const milestones = mockMilestones.map((milestone) => ({
    ...milestone,
    icon: <Target className={milestone.completed ? 'text-green-700' : 'text-gray-600'} size={20} />,
  }));

  // Calculate dashboard metrics from user profile
  const dashboardMetrics = {
    readinessScore: mockDashboardMetrics.readinessScore,
    projectedBalance: mockDashboardMetrics.projectedBalance,
    monthlyIncome: mockDashboardMetrics.monthlyIncome,
    replacementRate: mockDashboardMetrics.replacementRate,
    goalProgress: mockDashboardMetrics.goalProgress,
  };

  // AI Context
  const aiContext: AIContext = {
    userId,
    currentAge: userProfile.currentAge,
    retirementAge: userProfile.retirementAge,
    salary: userProfile.annualSalary,
    savings: userProfile.existingSavings,
    contributionRate: contributionRate,
    riskProfile: userProfile.riskTolerance || 'Moderate',
    currentBalance: currentBalance,
  };

  const handleSimulatorApply = (data: any) => {
    console.log('Apply simulator results:', data);
    // In production, this would update the user's plan
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-teal-50/20">
      {/* Main Content - Header is handled by App.tsx */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Readiness Card */}
          <div className="mb-10">
            <HeroReadinessCard
              readinessScore={dashboardMetrics.readinessScore}
              projectedBalance={dashboardMetrics.projectedBalance}
              monthlyIncome={dashboardMetrics.monthlyIncome}
              replacementRate={dashboardMetrics.replacementRate}
              goalProgress={dashboardMetrics.goalProgress}
              onSimulateClick={() => setShowSimulator(true)}
            />
          </div>

          {/* Learning Carousel & Retirement Simulator - Side by Side */}
          <div 
            className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-8 mb-10 items-start"
            role="region"
            aria-label="Learning and Retirement Simulator widgets"
          >
            {/* Learning Section - Left */}
            {lessons.length > 0 && (
              <div 
                id="learning-section" 
                className="w-full min-h-[280px] order-1 lg:order-1"
                role="region"
                aria-labelledby="learning-heading"
              >
                <LearningCarousel
                  lessons={lessons}
                  userId={userId}
                  onComplete={(lessonId) => {
                    console.log('Lesson completed:', lessonId);
                    // Update badge progress
                    const completedCount = parseInt(localStorage.getItem('completed_lessons_count') || '0') + 1;
                    localStorage.setItem('completed_lessons_count', completedCount.toString());
                  }}
                />
              </div>
            )}

            {/* Retirement Simulator Card - Right */}
            <div 
              className="w-full min-h-[300px] max-w-full order-2 lg:order-2"
              role="region"
              aria-labelledby="simulator-heading"
            >
              <RetirementSimulatorCard
                isLocked={!isEnrolled}
                onUnlock={handleEnroll}
              />
            </div>
          </div>

          {/* Advantage Tiles Grid - Below simulator */}
          <div className="mb-10">
            <AdvantageTilesGrid />
          </div>

          {/* KPI Row - Refined spacing */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Total Balance', value: `$${currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, change: '+2.4%' },
              { label: 'YTD Return', value: performance ? `+${performance.ytd.toFixed(1)}%` : '+8.2%', change: '' },
              { label: 'Contribution', value: `${contributionRate}%`, change: 'Auto-increase on' },
              { label: 'Retirement Age', value: `${userProfile.retirementAge}`, change: `${new Date().getFullYear() + (userProfile.retirementAge - userProfile.currentAge)}` },
            ].map((kpi, i) => (
              <div key={i} className="bg-white/92 backdrop-blur-sm rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-white/80 p-6 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow duration-300">
                <div className="text-sm text-gray-500 mb-2 font-medium">{kpi.label}</div>
                <div className="text-2xl font-display font-bold text-gray-900">{kpi.value}</div>
                {kpi.change && <div className="text-xs text-green-600 mt-2 font-medium">{kpi.change}</div>}
              </div>
            ))}
          </div>

          {/* Main Grid - Generous spacing */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {/* Left Column - 2/3 width */}
            <div className="lg:col-span-2 space-y-6">
              {/* Rate of Return */}
              {performance && (
                <RateOfReturnTile
                  ytd={performance.ytd}
                  oneYear={performance.oneYear}
                  threeYear={performance.threeYear}
                  annualized={performance.annualized}
                  sparkline={performance.sparkline}
                />
              )}

              {/* Recent Transactions */}
              <RecentTransactions
                transactions={transactions}
                onFilterChange={(filters) => {
                  console.log('Filter changed:', filters);
                }}
              />

              {/* Next Best Actions */}
              <NextBestActionCard nudges={nudges} />
            </div>

            {/* Right Column - 1/3 width, sticky */}
            <div className="space-y-6">
              {/* AI Insights Panel */}
              <AiInsightPanel context={aiContext} />

              {/* Peer Benchmark */}
              <PeerBenchmark userId={userId} />

              {/* Milestones */}
              <MilestonesCard milestones={milestones} />
            </div>
          </div>
        </div>

      {/* Goal Simulator Modal */}
      <GoalSimulatorModal
        isOpen={showSimulator}
        onClose={() => setShowSimulator(false)}
        currentAge={userProfile.currentAge}
        retirementAge={userProfile.retirementAge}
        salary={userProfile.annualSalary}
        existingSavings={userProfile.existingSavings}
        currentContributionRate={contributionRate}
        onApply={handleSimulatorApply}
      />
    </div>
  );
};
