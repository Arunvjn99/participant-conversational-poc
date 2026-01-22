import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, DollarSign, Play, Download } from 'lucide-react';
import { formatCurrency, formatPercent } from '../utils/format';
import { DonutReadiness } from './DonutReadiness';
import { HeroIllustration } from './HeroIllustration';

interface HeroReadinessCardProps {
  readinessScore: number;
  projectedBalance: number;
  monthlyIncome: number;
  replacementRate: number;
  goalProgress: number;
  onSimulateClick: () => void;
}

export const HeroReadinessCard: React.FC<HeroReadinessCardProps> = ({
  readinessScore,
  projectedBalance,
  monthlyIncome,
  replacementRate,
  goalProgress,
  onSimulateClick,
}) => {
  const [animatedBalance, setAnimatedBalance] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const stepTime = duration / steps;
    const balanceStep = projectedBalance / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setAnimatedBalance(Math.min(projectedBalance, balanceStep * currentStep));
      if (currentStep >= steps) {
        clearInterval(interval);
        setAnimatedBalance(projectedBalance);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [projectedBalance]);

  // Determine variant based on readiness score
  const getVariant = () => {
    if (readinessScore >= 70) return 'ontrack';
    if (readinessScore >= 40) return 'attention';
    return 'atrisk';
  };

  return (
    <div className="relative bg-gradient-to-br from-[rgba(233,243,255,0.65)] to-[rgba(240,255,250,0.55)] rounded-xl p-8 border border-white/50 shadow-[0_12px_32px_rgba(11,88,255,0.06)] overflow-hidden">
      {/* Glass layer */}
      <div className="absolute inset-0 bg-white/92 backdrop-blur-md rounded-xl" />
      
      {/* Background illustration - muted, behind donut */}
      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-8 w-48 h-48 opacity-5 pointer-events-none">
        <HeroIllustration opacity={0.05} />
      </div>

      <div className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Donut with halo + microcopy */}
          <div className="flex flex-col items-center lg:items-start">
            <div className="relative">
              {/* Subtle halo effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-full blur-2xl scale-110" />
              <DonutReadiness 
                value={readinessScore} 
                variant={getVariant()}
                size={160}
                strokeWidth={10}
              />
            </div>
            <p className="text-sm text-gray-600 mt-6 text-center lg:text-left max-w-xs leading-relaxed">
              Based on your current plan, you're on track for a comfortable retirement
            </p>
          </div>

          {/* Right: Balance + Metrics + Progress + CTA */}
          <div className="space-y-8">
            {/* Projected Balance - Very Large */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="text-[#0A2B6B]" size={20} />
                <h3 className="text-lg font-display font-semibold text-gray-900">Projected Balance</h3>
              </div>
              <p className="text-5xl font-display font-bold text-gray-900 tracking-tight">
                {formatCurrency(animatedBalance, { showCents: false })}
              </p>
              <p className="text-sm text-gray-500 mt-2">At retirement age</p>
            </div>

            {/* Three-column compact metrics row */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Target className="text-[#00B37E]" size={14} />
                  <span className="text-xs font-medium text-gray-600">Monthly Income</span>
                </div>
                <p className="text-xl font-display font-bold text-gray-900">
                  {formatCurrency(monthlyIncome)}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <DollarSign className="text-[#0A2B6B]" size={14} />
                  <span className="text-xs font-medium text-gray-600">Replacement</span>
                </div>
                <p className="text-xl font-display font-bold text-[#00B37E]">
                  {formatPercent(replacementRate)}
                </p>
              </div>
              <div>
                <div className="mb-1.5">
                  <span className="text-xs font-medium text-gray-600">Goal Progress</span>
                </div>
                <p className="text-xl font-display font-bold text-gray-900">
                  {Math.round(goalProgress)}%
                </p>
              </div>
            </div>

            {/* Goal Progress Bar - Horizontal gradient */}
            <div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] transition-all duration-1000 ease-out rounded-full"
                  style={{ width: `${goalProgress}%` }}
                  role="progressbar"
                  aria-valuenow={goalProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Goal progress: ${Math.round(goalProgress)}%`}
                />
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {/* Primary: Simulate - Big rounded gradient button with glow */}
              <button
                onClick={onSimulateClick}
                className="flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] text-white font-display font-semibold rounded-[10px] hover:shadow-[0_8px_24px_rgba(11,88,255,0.12)] transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 shadow-sm"
                aria-label="Open goal simulator"
              >
                <Play size={18} />
                Simulate
              </button>

              {/* Secondary: Download - Ghost button */}
              <button
                onClick={() => console.log('Download summary')}
                className="flex items-center justify-center gap-2 px-8 py-3.5 border-2 border-gray-200 text-gray-700 font-display font-semibold rounded-[10px] hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
                aria-label="Download retirement summary"
              >
                <Download size={18} />
                Download
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
