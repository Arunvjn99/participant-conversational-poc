import React, { useState } from 'react';
import { TrendingUp, Target, DollarSign } from 'lucide-react';
import { DonutReadiness } from './DonutReadiness';
import { MetricTile } from './MetricTile';
import { GoalProgressBar } from './GoalProgressBar';
import { HeroIllustration } from './HeroIllustration';
import { HeroCTA } from './HeroCTA';
import { formatCurrency, formatPercent } from '../utils/format';
import { useSimulation } from '../hooks/useSimulation';

interface HeroReadinessPanelProps {
  projectedBalance?: number;
  monthlyIncome?: number;
  replacementRate?: number;
  readinessScore?: number;
  goalProgressPct?: number;
  variant?: 'ontrack' | 'attention' | 'atrisk';
  onSimulateClick?: () => void;
  onDownloadClick?: () => void;
  className?: string;
}

export const HeroReadinessPanel: React.FC<HeroReadinessPanelProps> = ({
  projectedBalance = 1250000,
  monthlyIncome = 4200,
  replacementRate = 59,
  readinessScore = 72,
  goalProgressPct = 72,
  variant = 'ontrack',
  onSimulateClick,
  onDownloadClick,
  className = '',
}) => {
  const [showSimulator, setShowSimulator] = useState(false);
  const { simulate, loading, result } = useSimulation();

  const handleSimulate = async () => {
    if (onSimulateClick) {
      onSimulateClick();
    } else {
      // Default simulation (only if no handler provided)
      try {
        await simulate({
          currentAge: 30,
          retirementAge: 65,
          contributionPct: 6,
          allocationMix: 'Balanced',
        });
        setShowSimulator(true);
      } catch (error) {
        console.error('Simulation failed:', error);
      }
    }
  };

  const handleDownload = () => {
    if (onDownloadClick) {
      onDownloadClick();
    } else {
      // Default download behavior
      console.log('Downloading summary...');
    }
  };

  const getReplacementRateColor = () => {
    if (replacementRate >= 80) return { positive: true, warning: false };
    if (replacementRate >= 60) return { positive: false, warning: true };
    return { positive: false, warning: false };
  };

  const replacementColor = getReplacementRateColor();

  return (
    <div className={`relative bg-gradient-to-br from-blue-50/80 to-teal-50/60 rounded-xl p-8 border border-white/50 shadow-sm overflow-hidden ${className}`}>
      {/* Glass layer */}
      <div className="absolute inset-0 bg-white/40 backdrop-blur-sm rounded-xl" />
      
      {/* Background illustration */}
      <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none">
        <HeroIllustration opacity={0.1} />
      </div>

      <div className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Donut + Supporting Copy */}
          <div className="flex flex-col items-center lg:items-start">
            <DonutReadiness value={readinessScore} variant={variant} />
            <p className="text-sm text-gray-600 mt-6 text-center lg:text-left max-w-xs">
              Based on your current plan, you're on track for a comfortable retirement
            </p>
          </div>

          {/* Right Column: Balance + Metrics + Progress + CTA */}
          <div className="space-y-6">
            {/* Projected Balance */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="text-[#0A2B6B]" size={20} />
                <h3 className="text-lg font-display font-semibold text-gray-900">Projected Balance</h3>
              </div>
              <p className="text-5xl font-display font-bold text-gray-900">
                {formatCurrency(projectedBalance, { showCents: false })}
              </p>
              <p className="text-sm text-gray-600 mt-1">At retirement age</p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4">
              <MetricTile
                icon={<Target className="text-[#00B37E]" size={16} />}
                label="Monthly Income"
                value={formatCurrency(monthlyIncome)}
              />
              <MetricTile
                icon={<DollarSign className="text-[#0A2B6B]" size={16} />}
                label="Replacement Rate"
                value={formatPercent(replacementRate)}
                positive={replacementColor.positive}
                warning={replacementColor.warning}
              />
            </div>

            {/* Goal Progress Bar */}
            <GoalProgressBar percent={goalProgressPct} />

            {/* CTA Buttons */}
            <HeroCTA
              onSimulateClick={handleSimulate}
              onDownloadClick={handleDownload}
            />
          </div>
        </div>
      </div>

      {/* Simulator Result Modal (if using default) */}
      {showSimulator && result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4">Simulation Results</h3>
            <div className="space-y-2">
              <p>Projected Balance: {formatCurrency(result.projectedBalance, { showCents: false })}</p>
              <p>Monthly Income: {formatCurrency(result.monthlyIncome)}</p>
              <p>Replacement Rate: {formatPercent(result.replacementRate)}</p>
            </div>
            <button
              onClick={() => setShowSimulator(false)}
              className="mt-6 w-full px-4 py-2 bg-[#0A2B6B] text-white rounded-lg hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

