import React from 'react';
import { TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface ContributionHealthProps {
  contributionRate: number;
  peerAverage: number;
  onOptimize: () => void;
}

export const ContributionHealth: React.FC<ContributionHealthProps> = ({
  contributionRate,
  peerAverage,
  onOptimize,
}) => {
  const isAboveAverage = contributionRate >= peerAverage;
  const gap = Math.abs(contributionRate - peerAverage);

  // Calculate what +1% would add
  const additionalAnnual = 75000 * 0.01; // Assuming $75k salary for demo

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Contribution Health</h2>
        <Button
          variant="primary"
          size="sm"
          onClick={onOptimize}
          ariaLabel="Optimize contribution"
        >
          Optimize
        </Button>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-[#6B7280] mb-1">Your Rate</div>
            <div className="text-3xl font-semibold text-gray-900">{contributionRate}%</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-[#6B7280] mb-1">Peer Average</div>
            <div className="text-lg font-medium text-gray-700">{peerAverage}%</div>
          </div>
        </div>
        <div className="relative h-3 bg-[#E6E9EE] rounded-full overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] rounded-full transition-all duration-500"
            style={{ width: `${(contributionRate / 20) * 100}%` }}
          />
        </div>
        <div className={`p-3 rounded-lg ${isAboveAverage ? 'bg-[#16A34A]/10' : 'bg-amber-50'}`}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className={isAboveAverage ? 'text-[#16A34A]' : 'text-amber-600'} size={16} />
            <span className={`text-sm font-medium ${isAboveAverage ? 'text-[#16A34A]' : 'text-amber-700'}`}>
              {isAboveAverage ? 'Above average' : `${gap}% below peer average`}
            </span>
          </div>
          <div className="text-xs text-[#6B7280]">
            +1% increase adds ~${additionalAnnual.toLocaleString()}/year to your retirement
          </div>
        </div>
      </div>
    </Card>
  );
};
