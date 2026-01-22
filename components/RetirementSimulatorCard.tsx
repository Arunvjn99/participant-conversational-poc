import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Trophy, Lock } from 'lucide-react'; 

// Mock Data for the gamification badges
const GAMIFICATION_BADGES = [
  { id: 'starter', label: 'Starter Saver', icon: '🌱' },
  { id: 'learner', label: 'Fast Learner', icon: '📚' },
];

interface RetirementSimulatorCardProps {
  isLocked?: boolean;
  onUnlock?: () => void;
  // Optional: Pass in user data if available, otherwise defaults are used inside
  currentAge?: number;
  retirementAge?: number;
  salary?: number;
  savings?: number;
  contributionPct?: number;
}

export const RetirementSimulatorCard: React.FC<RetirementSimulatorCardProps> = ({ 
  isLocked = false, 
  onUnlock,
  currentAge: propCurrentAge,
  retirementAge: propRetirementAge,
  salary: propSalary,
  savings: propSavings,
  contributionPct: propContributionPct,
}) => {
  // Default values for simulation, use props if provided
  const defaultData = {
    currentAge: propCurrentAge ?? 32,
    retirementAge: propRetirementAge ?? 65,
    salary: propSalary ?? 75000,
    savings: propSavings ?? 12000,
    contributionPct: propContributionPct ?? 6,
  };
  
  // Local simulation state
  const [contributionRate, setContributionRate] = useState(defaultData.contributionPct);
  const [projectedBalance, setProjectedBalance] = useState(0);
  const [readinessScore, setReadinessScore] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);

  // Update contribution rate when prop changes
  useEffect(() => {
    if (propContributionPct !== undefined) {
      setContributionRate(propContributionPct);
    }
  }, [propContributionPct]);

  // Listen for AI simulation updates
  useEffect(() => {
    const handleSimulationUpdate = (event: CustomEvent) => {
      const simulationData = event.detail;
      if (simulationData.projectedBalance) {
        setProjectedBalance(simulationData.projectedBalance);
      }
      if (simulationData.monthlyIncome) {
        setMonthlyIncome(simulationData.monthlyIncome);
      }
      if (simulationData.readinessScore !== undefined) {
        setReadinessScore(simulationData.readinessScore);
      }
    };

    // Also check localStorage for simulation data
    const storedSimulation = localStorage.getItem('ai_simulation_data');
    if (storedSimulation) {
      try {
        const data = JSON.parse(storedSimulation);
        if (data.projectedBalance) setProjectedBalance(data.projectedBalance);
        if (data.monthlyIncome) setMonthlyIncome(data.monthlyIncome);
        if (data.readinessScore !== undefined) setReadinessScore(data.readinessScore);
      } catch (e) {
        console.error('Failed to parse stored simulation data:', e);
      }
    }

    window.addEventListener('aiSimulationUpdate', handleSimulationUpdate as EventListener);
    
    return () => {
      window.removeEventListener('aiSimulationUpdate', handleSimulationUpdate as EventListener);
    };
  }, []);

  // Deterministic simulation logic
  useEffect(() => {
    const years = defaultData.retirementAge - defaultData.currentAge;
    if (years <= 0) {
      setProjectedBalance(defaultData.savings);
      setMonthlyIncome(Math.round((defaultData.savings * 0.04) / 12));
      setReadinessScore(0);
      return;
    }

    const rate = 0.06; // Assumed 6% return
    const salaryGrowth = 0.03; // Assumed 3% salary growth
    
    let balance = defaultData.savings;
    let currentSalary = defaultData.salary;
    for (let i = 0; i < years; i++) {
      const annualContrib = currentSalary * (contributionRate / 100);
      balance = (balance + annualContrib) * (1 + rate);
      currentSalary = currentSalary * (1 + salaryGrowth);
    }

    const projected = Math.round(balance);
    const monthly = Math.round((projected * 0.04) / 12); // 4% withdrawal rule
    const goalMonthly = (currentSalary * 0.8) / 12; // 80% income replacement goal
    const score = Math.min(100, Math.round((monthly / goalMonthly) * 100));

    setProjectedBalance(projected);
    setMonthlyIncome(monthly);
    setReadinessScore(score);
  }, [contributionRate, defaultData.currentAge, defaultData.retirementAge, defaultData.salary, defaultData.savings]);

  return (
    <div 
      className="w-full bg-white rounded-[12px] p-4 sm:p-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)] min-h-[380px] max-h-[480px] flex flex-col gap-4 relative overflow-hidden"
      role="region"
      aria-labelledby="simulator-heading"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* Locked Overlay */}
      {isLocked && (
        <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[4px] flex flex-col items-center justify-center text-center rounded-xl transition-all">
          <div className="bg-white p-4 rounded-full shadow-xl mb-4 animate-bounce">
            <Lock className="text-[#0A2B6B] w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-gray-900 mb-2">Unlock Your Personalized Score</h4>
          <p className="text-sm text-gray-600 mb-6 max-w-xs">Enroll in the plan to see your projected retirement income and earn badges.</p>
          <div className="flex gap-3">
            <button 
              onClick={onUnlock} 
              className="bg-[#0A2B6B] hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg shadow-lg shadow-blue-500/20 transition-all"
            >
              Enroll Now
            </button>
            <button className="text-gray-600 hover:bg-white/80 font-semibold py-2 px-4 rounded-lg transition-all">
              Learn more
            </button>
          </div>
        </div>
      )}

      {/* Header Block */}
      <div className={`transition-opacity duration-500 ${isLocked ? 'opacity-40' : 'opacity-100'}`}>
        <h3 id="simulator-heading" className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Sparkles className="text-[#00B37E] w-5 h-5" />
          Retirement Goal Simulator
        </h3>
        <p className="text-xs text-gray-500 mt-1">See how small changes today impact your future.</p>
      </div>

      {/* KPI Row - Two Metric Tiles */}
      <div className={`grid grid-cols-2 gap-2 transition-opacity duration-500 ${isLocked ? 'opacity-40' : 'opacity-100'}`}>
        <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
          <div className="text-[10px] text-gray-500 mb-0.5">Projected Balance</div>
          <div className="text-base font-bold text-[#0A2B6B]">${projectedBalance.toLocaleString()}</div>
        </div>
        <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
          <div className="text-[10px] text-gray-500 mb-0.5">Monthly Income</div>
          <div className="text-base font-bold text-[#00B37E]">${monthlyIncome.toLocaleString()}</div>
        </div>
      </div>

      {/* Centered Donut - Vertically Centered */}
      <div className={`flex-1 flex items-center justify-center transition-opacity duration-500 ${isLocked ? 'opacity-40' : 'opacity-100'}`}>
        <div className="relative w-[180px] h-[180px]">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="90" cy="90" r="82" stroke="#E5E7EB" strokeWidth="10" fill="transparent" />
            <circle 
              cx="90" cy="90" r="82" 
              stroke="#00B37E" 
              strokeWidth="10" 
              fill="transparent"
              strokeDasharray={515} 
              strokeDashoffset={515 - (515 * readinessScore) / 100}
              className="transition-all duration-1000 ease-out" 
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-gray-900">{readinessScore}</span>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mt-0.5">Score</span>
          </div>
        </div>
      </div>

      {/* Contribution Rate Slider */}
      <div className={`bg-gray-50 p-3 rounded-lg border border-gray-200 transition-opacity duration-500 ${isLocked ? 'opacity-40' : 'opacity-100'}`}>
        <div className="flex justify-between items-center mb-2">
          <label className="text-xs font-bold text-gray-700">Contribution Rate</label>
          <span className="text-xs font-bold text-[#0A2B6B]">{contributionRate}%</span>
        </div>
        <input 
          type="range" min="0" max="20" step="1"
          value={contributionRate}
          onChange={(e) => setContributionRate(Number(e.target.value))}
          className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0A2B6B]"
          disabled={isLocked}
          aria-label="Adjust contribution rate"
        />
      </div>

      {/* Button Row */}
      <div className={`flex gap-2 transition-opacity duration-500 ${isLocked ? 'opacity-40' : 'opacity-100'}`}>
        <button 
          className="flex-1 flex items-center justify-center gap-1.5 bg-[#0A2B6B] hover:bg-blue-700 text-white text-sm font-semibold py-2 px-3 rounded-lg shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2" 
          disabled={isLocked}
          onClick={() => {
            // Trigger recalculation
            const event = new CustomEvent('recalculateSimulation', { detail: { contributionRate } });
            window.dispatchEvent(event);
          }}
          aria-label="Recalculate retirement projection"
        >
          <RefreshCw size={14} /> Recalculate
        </button>
        <button 
          className="flex-1 flex items-center justify-center border-2 border-[#0A2B6B] text-[#0A2B6B] text-sm font-semibold py-2 px-3 rounded-lg hover:bg-blue-50 transition-all focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2" 
          disabled={isLocked}
          aria-label="Save current scenario"
        >
          Save Scenario
        </button>
      </div>
    </div>
  );
};
