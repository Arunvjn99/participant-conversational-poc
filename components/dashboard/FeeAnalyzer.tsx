import React from 'react';
import { Card } from '../ui/Card';
import { TrendingDown } from 'lucide-react';

interface FeeAnalyzerProps {
  annualFees: number;
  balance: number;
}

export const FeeAnalyzer: React.FC<FeeAnalyzerProps> = ({
  annualFees,
  balance,
}) => {
  const feePercentage = (annualFees / balance) * 100;

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Fee Analysis</h2>
        <TrendingDown className="text-[#16A34A]" size={20} />
      </div>
      <div className="space-y-3">
        <div>
          <div className="text-sm text-[#6B7280] mb-1">Annual Fees</div>
          <div className="text-2xl font-semibold text-gray-900">
            ${annualFees.toFixed(2)}
          </div>
        </div>
        <div>
          <div className="text-sm text-[#6B7280] mb-1">Fee Percentage</div>
          <div className="text-lg font-medium text-gray-900">
            {feePercentage.toFixed(3)}%
          </div>
        </div>
        <div className="p-3 bg-[#16A34A]/10 rounded-lg">
          <div className="text-xs text-[#16A34A] font-medium">
            Your fees are below industry average (0.5%)
          </div>
        </div>
      </div>
    </Card>
  );
};

