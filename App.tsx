import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, ChevronRight, DollarSign, PieChart, 
  Settings, User, Download, ArrowLeft, BarChart2 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart as RePieChart, Pie, Cell } from 'recharts';

import { Login } from './views/Login.tsx';
import { PreEnrollment } from './views/PreEnrollment.tsx';
import { ForgotPasswordEmail, ForgotPasswordOTP, ForgotPasswordReset, ForgotPasswordSuccess } from './views/ForgotPassword.tsx';
import { OnboardingWizard } from './views/OnboardingWizard.tsx';
import { InvestmentElections } from './views/InvestmentElections.tsx';
import { Review } from './views/Review.tsx'; // New Import
import { Dashboard } from './pages/Dashboard.tsx';
import { Contribution } from './pages/Contribution.tsx';
import { PostEnrollmentDashboard } from './views/PostEnrollmentDashboard';
import { VoiceModePage } from './components/VoiceModePage';
import { RetirementAssistantPage } from './pages/RetirementAssistantPage';
import { Header, NavItem } from './components/Header';
import { Button, Card, Badge, ProgressBar } from './components/UIComponents';
import { AppStep, UserState, Plan, InvestmentFund, UserProfile } from './types';
import { getAIRecommendation } from './services/geminiService';

// --- MOCK DATA ---
const PLANS: Plan[] = [
  {
    id: 'p1', name: 'Traditional 401(k)', type: '401(k)', match: '100% up to 6%',
    description: 'Contributions are pre-tax. You pay taxes upon withdrawal in retirement.',
    features: ['Pre-tax contributions', 'Immediate tax break', 'Employer Match'],
    recommended: true, fitScore: 92
  },
  {
    id: 'p2', name: 'Roth 401(k)', type: 'Roth 401(k)', match: '100% up to 6%',
    description: 'Contributions are after-tax. Withdrawals in retirement are tax-free.',
    features: ['Tax-free growth', 'Tax-free withdrawal', 'Employer Match'],
    fitScore: 78
  }
];

const FUNDS: InvestmentFund[] = [
  { 
    id: 'f1', name: 'Vanguard Total Stock', ticker: 'VTI', family: 'Vanguard',
    assetClass: 'Equity', type: 'Equity', sourceType: 'Plan',
    expenseRatio: 0.03, riskLevel: 8, allocation: 0, returns: [10, 12, 15, 14, 18, 22] 
  },
  { 
    id: 'f2', name: 'Vanguard Total Bond', ticker: 'BND', family: 'Vanguard',
    assetClass: 'Fixed Income', type: 'Bond', sourceType: 'Plan',
    expenseRatio: 0.05, riskLevel: 3, allocation: 0, returns: [2, 3, 2.5, 3, 3.5, 4] 
  },
  { 
    id: 'f3', name: 'Intl Growth Fund', ticker: 'VXUS', family: 'Vanguard',
    assetClass: 'Equity', type: 'Equity', sourceType: 'Plan',
    expenseRatio: 0.08, riskLevel: 9, allocation: 0, returns: [8, 9, 11, 10, 14, 16] 
  },
  { 
    id: 'f4', name: 'Target Retirement 2060', ticker: 'VTTSX', family: 'Vanguard',
    assetClass: 'Target Date', type: 'Target Date', sourceType: 'Plan',
    expenseRatio: 0.08, riskLevel: 6, allocation: 0, returns: [6, 8, 9, 10, 12, 14] 
  },
];

const INITIAL_PROFILE: UserProfile = {
  currentAge: 30,
  retirementAge: 65,
  annualSalary: 85000,
  salaryGrowth: 3,
  existingSavings: 15000,
  otherSavings: 5000,
  riskTolerance: 'AI',
  desiredRetirementIncome: 6000,
  isIncomeGoalAutomated: true,
};

// --- MAIN APP COMPONENT ---
const App: React.FC = () => {
  const [user, setUser] = useState<UserState>({
    isLoggedIn: false,
    name: 'Satish',
    profile: INITIAL_PROFILE,
    selectedPlanId: null,
    contributionRate: 6,
    autoIncrease: true,
    autoIncreaseStep: 1,
    autoIncreaseCap: 15,
    autoIncreaseStartYear: 2025,
    investments: FUNDS,
    step: AppStep.VOICE_MODE, // Changed to VOICE_MODE for testing
  });

  // --- HANDLERS ---
  const handleLogin = () => setUser({ ...user, isLoggedIn: true, step: AppStep.DASHBOARD_PRE });
  const handleStart = (wizardData?: any) => {
    // If wizard data is provided, go directly to plan selection
    // Otherwise, go to onboarding
    if (wizardData) {
      // Map risk profile to proper format
      const mapRiskProfile = (risk?: string): 'Conservative' | 'Moderate' | 'Aggressive' | 'AI' => {
        if (!risk) return 'AI';
        const lower = risk.toLowerCase();
        if (lower === 'conservative') return 'Conservative';
        if (lower === 'moderate') return 'Moderate';
        if (lower === 'aggressive') return 'Aggressive';
        return 'AI';
      };

      // Update user profile with wizard data
      const updatedProfile: UserProfile = {
        ...user.profile,
        currentAge: wizardData.currentAge || user.profile.currentAge,
        retirementAge: wizardData.retirementAge || user.profile.retirementAge,
        annualSalary: wizardData.salary || user.profile.annualSalary,
        existingSavings: wizardData.savings || user.profile.existingSavings,
        riskTolerance: mapRiskProfile(wizardData.riskProfile) || user.profile.riskTolerance,
      };
      setUser({ ...user, profile: updatedProfile, step: AppStep.PLAN_SELECTION });
    } else {
      setUser({ ...user, step: AppStep.ONBOARDING });
    }
  };
  
  const handleOnboardingComplete = (profile: UserProfile) => {
    setUser({ ...user, profile, step: AppStep.PLAN_SELECTION });
  };
  const handleOnboardingCancel = () => {
    setUser({ ...user, step: AppStep.DASHBOARD_PRE });
  };

  const handlePlanSelect = (id: string) => setUser({ ...user, selectedPlanId: id, step: AppStep.CONTRIBUTION });
  const handleContributionNext = () => setUser({ ...user, step: AppStep.INVESTMENTS });
  const handleContributionChange = (rate: number) => setUser({ ...user, contributionRate: rate });
  const handleAnnualIncreaseToggle = (enabled: boolean) => setUser({ ...user, autoIncrease: enabled });
  const handleAnnualIncreasePctChange = (value: number) => setUser({ ...user, autoIncreaseStep: value });
  
  const handleInvestmentUpdate = (newFunds: InvestmentFund[]) => {
    setUser({ ...user, investments: newFunds });
  };

  const handleInvestmentNext = () => setUser({ ...user, step: AppStep.REVIEW });
  const handleInvestmentBack = () => setUser({ ...user, step: AppStep.CONTRIBUTION });
  
  const handleReviewEdit = (step: AppStep) => setUser({ ...user, step });

  const handleConfirm = () => setUser({ ...user, step: AppStep.DASHBOARD_POST });
  
  // Forgot Password Flow Handlers
  const handleForgotPassword = () => setUser({ ...user, step: AppStep.FORGOT_PASSWORD_EMAIL });
  const handleToLogin = () => setUser({ ...user, step: AppStep.LOGIN });
  const handleEmailSubmitted = () => setUser({ ...user, step: AppStep.FORGOT_PASSWORD_OTP });
  const handleOtpVerified = () => setUser({ ...user, step: AppStep.FORGOT_PASSWORD_RESET });
  const handlePasswordReset = () => setUser({ ...user, step: AppStep.FORGOT_PASSWORD_SUCCESS });

  // --- HEADER NAVIGATION MAPPING ---
  const mapStepToNav = (step: AppStep): string | null => {
    switch(step) {
      case AppStep.DASHBOARD_PRE:
      case AppStep.DASHBOARD_POST:
        return 'dashboard';
      case AppStep.VOICE_MODE:
        return 'assistant';
      case AppStep.PLAN_SELECTION:
      case AppStep.ONBOARDING:
        return 'enrollment';
      case AppStep.CONTRIBUTION:
        return 'contribution';
      case AppStep.INVESTMENTS:
        return 'investment-portfolio';
      case AppStep.REVIEW:
        return 'review';
      default:
        return null;
    }
  };

  const handleNavChange = (key: string) => {
    if (key === 'dashboard' && user.isLoggedIn) {
      if (user.step !== AppStep.DASHBOARD_PRE && user.step !== AppStep.DASHBOARD_POST) {
        setUser({ ...user, step: AppStep.DASHBOARD_POST });
      }
    } else if (key === 'assistant' && user.isLoggedIn) {
      setUser({ ...user, step: AppStep.VOICE_MODE });
    }
    // TODO: enrollment, profile, transactions, account-statements, investment-portfolio
  };

  // --- HEADER ACTION HANDLERS ---
  const handleProfileClick = () => {
    // Navigate to profile page or open profile modal
    console.log('Profile clicked');
  };

  const handleSettingsClick = () => {
    // Navigate to settings page
    console.log('Settings clicked');
  };

  const handleSwitchEmployerClick = () => {
    // Handle employer switching
    console.log('Switch employer clicked');
  };

  const handleLogoutClick = () => {
    setUser({ ...user, isLoggedIn: false, step: AppStep.LOGIN });
  };

  const handleNotificationClick = () => {
    // Open notifications panel
    console.log('Notifications clicked');
  };

  const handleHelpClick = () => {
    // Open help center
    console.log('Help clicked');
  };

  // Get user initials from name
  const getUserInitials = (name: string): string => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  // --- SUB-VIEWS (Inline for simple views, imported for complex ones) ---
  
  // 1. Plan Selection View
  const PlanSelectionView = () => {
    // Determine recommended plan based on wizard data
    // If user has wizard data, suggest plan based on their profile
    const getRecommendedPlan = () => {
      // Simple logic: if user is younger (<40) or has higher risk tolerance, recommend Roth
      // Otherwise recommend Traditional
      const age = user.profile.currentAge || 30;
      const riskTolerance = user.profile.riskTolerance;
      const salary = user.profile.annualSalary || 85000;
      
      // Younger users or aggressive risk tolerance -> Roth
      if (age < 40 || riskTolerance === 'Aggressive') {
        return 'p2'; // Roth 401(k)
      }
      // Higher salary or conservative -> Traditional
      if (salary > 100000 || riskTolerance === 'Conservative') {
        return 'p1'; // Traditional 401(k)
      }
      // Default to Traditional
      return 'p1';
    };

    const recommendedPlanId = getRecommendedPlan();
    const plansWithRecommendation = PLANS.map(plan => ({
      ...plan,
      recommended: plan.id === recommendedPlanId,
      fitScore: plan.id === recommendedPlanId ? 92 : (plan.id === 'p1' ? 78 : 85)
    }));

    // Get recommendation reason based on wizard data
    const getRecommendationReason = () => {
      const age = user.profile.currentAge || 30;
      const riskTolerance = user.profile.riskTolerance;
      const salary = user.profile.annualSalary || 85000;
      
      if (recommendedPlanId === 'p2') {
        return `Based on your age (${age}) and risk profile, a Roth 401(k) allows you to pay taxes now at a lower rate and enjoy tax-free growth.`;
      } else {
        return `Based on your current salary ($${salary.toLocaleString()}) and tax bracket, deferring taxes with a Traditional 401(k) is mathematically advantageous.`;
      }
    };

    return (
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-3xl font-display font-bold">Choose your plan</h2>
            <p className="text-gray-600 mt-2">Based on your personalized information, we've recommended a plan that fits your needs.</p>
          </div>
          <div className="grid gap-6">
            {plansWithRecommendation.map(plan => (
              <Card key={plan.id} hoverEffect className={`relative border-2 ${plan.recommended ? 'border-teal-500' : 'border-transparent'}`}>
                {plan.recommended && (
                  <div className="absolute -top-3 left-6 bg-teal-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                    AI Recommended • {plan.fitScore}% Fit
                  </div>
                )}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-gray-500 mt-1">{plan.match} Match</p>
                  </div>
                  <div className="p-2 bg-blue-50 rounded-lg"><DollarSign className="text-primary"/></div>
                </div>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                <div className="flex gap-4 items-center">
                  <Button onClick={() => handlePlanSelect(plan.id)}>Select Plan</Button>
                  <div className="flex gap-2">
                    {plan.features.map(f => <span key={f} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{f}</span>)}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
        <div className="space-y-6">
           <Card className="bg-gradient-to-br from-white to-blue-50">
             <div className="flex items-center gap-2 mb-4">
               <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white"><User size={16}/></div>
               <span className="font-bold">Why we recommend {recommendedPlanId === 'p1' ? 'Traditional' : 'Roth'}</span>
             </div>
             <p className="text-sm text-gray-600 italic mb-4">
               "{getRecommendationReason()}"
             </p>
             <Button variant="ghost" size="sm" className="text-primary w-full text-left p-0 hover:bg-transparent">Read full analysis &rarr;</Button>
           </Card>
           
           {/* Profile Summary Widget */}
           <Card className="bg-gray-50">
              <h4 className="font-bold text-gray-800 mb-3 text-sm">Your Profile</h4>
              <div className="text-sm space-y-2">
                 <div className="flex justify-between"><span>Age</span> <span className="font-semibold">{user.profile.currentAge}</span></div>
                 <div className="flex justify-between"><span>Retire At</span> <span className="font-semibold">{user.profile.retirementAge}</span></div>
                 <div className="flex justify-between"><span>Salary</span> <span className="font-semibold">${(user.profile.annualSalary || 0).toLocaleString()}</span></div>
                 <div className="flex justify-between"><span>Risk</span> <span className="font-semibold text-primary">{user.profile.riskTolerance}</span></div>
              </div>
           </Card>
        </div>
      </div>
    );
  };

  // 2. Contribution View - Now using separate page component
  const ContributionView = () => {
    return (
      <Contribution
        contributionRate={user.contributionRate}
        onContributionChange={handleContributionChange}
        annualIncreaseEnabled={user.autoIncrease}
        onAnnualIncreaseToggle={handleAnnualIncreaseToggle}
        annualIncreasePct={user.autoIncreaseStep || 1}
        onAnnualIncreasePctChange={handleAnnualIncreasePctChange}
        onNext={handleContributionNext}
        userProfile={user.profile}
      />
    );
  };

  // --- RENDER CURRENT VIEW ---
  const renderStep = () => {
    switch(user.step) {
      case AppStep.LOGIN: 
        return <Login onLogin={handleLogin} onForgotPassword={handleForgotPassword} />;
      case AppStep.FORGOT_PASSWORD_EMAIL: 
        return <ForgotPasswordEmail onNext={handleEmailSubmitted} onBack={handleToLogin} />;
      case AppStep.FORGOT_PASSWORD_OTP: 
        return <ForgotPasswordOTP onNext={handleOtpVerified} onBack={handleForgotPassword} />;
      case AppStep.FORGOT_PASSWORD_RESET: 
        return <ForgotPasswordReset onNext={handlePasswordReset} onBack={handleToLogin} />;
      case AppStep.FORGOT_PASSWORD_SUCCESS: 
        return <ForgotPasswordSuccess onComplete={handleToLogin} />;
      case AppStep.DASHBOARD_PRE: 
        return <PreEnrollment onStart={handleStart} />;
      case AppStep.ONBOARDING:
        return <OnboardingWizard 
          initialProfile={user.profile} 
          onComplete={handleOnboardingComplete} 
          onCancel={handleOnboardingCancel}
        />;
      case AppStep.PLAN_SELECTION: 
        return <PlanSelectionView />;
      case AppStep.CONTRIBUTION: 
        return <ContributionView />;
      case AppStep.INVESTMENTS: 
        return <InvestmentElections 
          userState={user} 
          onUpdateInvestments={handleInvestmentUpdate}
          onNext={handleInvestmentNext}
          onBack={handleInvestmentBack}
        />;
      case AppStep.REVIEW: 
        return <Review 
          userState={user} 
          onConfirm={handleConfirm}
          onEdit={handleReviewEdit}
        />;
      case AppStep.DASHBOARD_POST: 
        // Use PostEnrollmentDashboard for the new premium dashboard
        return <PostEnrollmentDashboard />;
        // Alternative: Use original Dashboard component
        // return (
        //   <Dashboard
        //     userProfile={user.profile}
        //     contributionRate={user.contributionRate}
        //     currentBalance={14250}
        //     userId="user-123"
        //     accountId="account-123"
        //   />
        // );
      case AppStep.VOICE_MODE:
        return <RetirementAssistantPage />;
      default: 
        return <Login onLogin={handleLogin} onForgotPassword={handleForgotPassword} />;
    }
  };

  const isAuthFlow = [
    AppStep.LOGIN, 
    AppStep.FORGOT_PASSWORD_EMAIL, 
    AppStep.FORGOT_PASSWORD_OTP, 
    AppStep.FORGOT_PASSWORD_RESET, 
    AppStep.FORGOT_PASSWORD_SUCCESS,
    AppStep.ONBOARDING
  ].includes(user.step);

  const activeNav = mapStepToNav(user.step) || (user.step === AppStep.DASHBOARD_PRE || user.step === AppStep.DASHBOARD_POST ? 'dashboard' : null);
  const shouldShowHeader = !isAuthFlow && user.isLoggedIn;
  const isVoiceMode = user.step === AppStep.VOICE_MODE;

  return (
    <div
      className={
        shouldShowHeader
          ? `h-screen flex flex-col overflow-hidden ${isVoiceMode ? 'bg-transparent' : 'bg-neutral'} text-gray-800 font-sans selection:bg-primary/20`
          : `min-h-screen ${isVoiceMode ? 'bg-transparent' : 'bg-neutral'} text-gray-800 font-sans selection:bg-primary/20`
      }
    >
      {/* DUAL-BRAND HEADER (Except Auth Pages) */}
      {shouldShowHeader && (
        <Header
          platformLogo="" // Add your RetireReady logo path here, or leave empty for fallback icon
          clientLogo="" // Yellovate logo will be shown automatically when empty
          clientName="Yellovate Retirement Program" // Company name
          activeKey={activeNav || 'dashboard'} // Default to dashboard as active
          onNavChange={handleNavChange}
          userName={user.name}
          userInitials={getUserInitials(user.name)}
          onProfileClick={handleProfileClick}
          onSettingsClick={handleSettingsClick}
          onSwitchEmployerClick={handleSwitchEmployerClick}
          onLogoutClick={handleLogoutClick}
          onNotificationClick={handleNotificationClick}
          onHelpClick={handleHelpClick}
        />
      )}

      {/* MAIN CONTENT - scroll container when header is shown so page scroll works and sticky input sticks */}
      {shouldShowHeader ? (
        <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden ${isVoiceMode ? 'bg-transparent' : ''}`}>
          <main className={`animate-in fade-in duration-500 pt-[72px]`}>
            {renderStep()}
          </main>
        </div>
      ) : (
        <main className="animate-in fade-in duration-500">
          {renderStep()}
        </main>
      )}
    </div>
  );
};

export default App;