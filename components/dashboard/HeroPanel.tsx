import React from 'react';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { MetricTile } from '../ui/MetricTile';

interface HeroPanelProps {
  firstName: string;
  totalBalance: number;
  vestedBalance: number;
  readinessScore: number;
  projectedBalance: number;
  monthlyIncome: number;
  replacementRate: number;
  gapOrSurplus: number;
  aiInsight: string;
  onImproveContribution: () => void;
  onOptimizeInvestments: () => void;
  onViewStatement: () => void;
}

export const HeroPanel: React.FC<HeroPanelProps> = ({
  firstName,
  totalBalance,
  vestedBalance,
  readinessScore,
  projectedBalance,
  monthlyIncome,
  replacementRate,
  gapOrSurplus,
  aiInsight,
  onImproveContribution,
  onOptimizeInvestments,
  onViewStatement,
}) => {
  const status = readinessScore >= 70 ? 'On Track' : 'Needs Attention';
  const statusColor = readinessScore >= 70 ? 'bg-[#16A34A]' : 'bg-amber-500';

  // Calculate ring progress (0-100 to 0-360 degrees)
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (readinessScore / 100) * circumference;

  return (
    <Card className="mb-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Greeting & Balances */}
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 mb-4">
            Hello, {firstName}
          </h1>
          <div className="space-y-4">
            <MetricTile
              label="Total Balance"
              value={`$${totalBalance.toLocaleString()}`}
              trend="up"
            />
            <MetricTile
              label="Vested Balance"
              value={`$${vestedBalance.toLocaleString()}`}
            />
          </div>
        </div>

        {/* Middle: Readiness Score & Metrics */}
        <div className="flex flex-col items-center">
          <div className="relative mb-4">
            <svg width="120" height="120" className="transform -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke="#E6E9EE"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke={readinessScore >= 70 ? '#16A34A' : '#0A2B6B'}
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-gray-900">{readinessScore}</div>
              <div className="text-sm text-[#6B7280]">Score</div>
            </div>
          </div>
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium text-white ${statusColor} mb-4`}
          >
            {status}
          </div>
          <div
            className="text-center"
            role="status"
            aria-live="polite"
            aria-label={`Readiness score: ${readinessScore} out of 100. Status: ${status}`}
          >
            <div className="text-sm text-[#6B7280] mb-2">Projected at Retirement</div>
            <div className="text-xl font-semibold text-gray-900 mb-4">
              ${projectedBalance.toLocaleString()}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-[#6B7280]">Monthly Income</div>
                <div className="font-semibold">${monthlyIncome.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[#6B7280]">Replacement Rate</div>
                <div className="font-semibold">{replacementRate}%</div>
              </div>
            </div>
            {gapOrSurplus !== 0 && (
              <div className={`mt-2 text-sm ${gapOrSurplus > 0 ? 'text-[#16A34A]' : 'text-red-500'}`}>
                {gapOrSurplus > 0 ? '+' : ''}${Math.abs(gapOrSurplus).toLocaleString()} {gapOrSurplus > 0 ? 'surplus' : 'gap'}
              </div>
            )}
          </div>
        </div>

        {/* Right: AI Insight & Actions */}
        <div className="flex flex-col justify-between">
          <div className="bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-xl p-4 mb-4">
            <div className="flex items-start gap-2 mb-2">
              <TrendingUp className="text-[#0A2B6B] mt-0.5" size={20} />
              <div className="text-sm font-medium text-gray-900">AI Insight</div>
            </div>
            <p className="text-sm text-gray-700">{aiInsight}</p>
          </div>
          <div className="space-y-2">
            <Button
              variant="primary"
              size="md"
              onClick={onImproveContribution}
              className="w-full justify-center"
              ariaLabel="Improve contribution rate"
            >
              Improve Contribution
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={onOptimizeInvestments}
              className="w-full justify-center"
              ariaLabel="Optimize investments"
            >
              Optimize Investments
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={onViewStatement}
              className="w-full justify-center"
              ariaLabel="View statement"
            >
              View Statement <ArrowRight className="ml-2" size={16} />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

