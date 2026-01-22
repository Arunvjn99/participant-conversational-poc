import React from 'react';
import { Card } from '../ui/Card';

interface GoalProgressProps {
  replacementRate: number;
  targetRate: number;
  projectedIncome: number;
  targetIncome: number;
}

export const GoalProgress: React.FC<GoalProgressProps> = ({
  replacementRate,
  targetRate,
  projectedIncome,
  targetIncome,
}) => {
  const progress = Math.min(100, (replacementRate / targetRate) * 100);
  const gap = Math.max(0, targetIncome - projectedIncome);

  return (
    <Card>
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Replacement Rate Progress</h2>
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#6B7280]">Current Rate</span>
            <span className="text-lg font-semibold text-gray-900">{replacementRate}%</span>
          </div>
          <div className="relative h-4 bg-[#E6E9EE] rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-xs text-[#6B7280] mt-1">Target: {targetRate}%</div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#E6E9EE]">
          <div>
            <div className="text-sm text-[#6B7280] mb-1">Projected Income</div>
            <div className="text-xl font-semibold text-gray-900">
              ${projectedIncome.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-sm text-[#6B7280] mb-1">Target Income</div>
            <div className="text-xl font-semibold text-gray-900">
              ${targetIncome.toLocaleString()}
            </div>
          </div>
        </div>
        {gap > 0 && (
          <div className="p-3 bg-amber-50 rounded-lg">
            <div className="text-sm font-medium text-amber-700 mb-1">Gap to Target</div>
            <div className="text-lg font-semibold text-amber-900">
              ${gap.toLocaleString()} per year
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
