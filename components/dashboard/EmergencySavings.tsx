import React from 'react';
import { Shield, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface EmergencySavingsProps {
  monthsCovered: number;
  onUpdate: () => void;
}

export const EmergencySavings: React.FC<EmergencySavingsProps> = ({
  monthsCovered,
  onUpdate,
}) => {
  const isHealthy = monthsCovered >= 6;
  const targetMonths = 6;

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Emergency Fund</h2>
        {isHealthy ? (
          <Shield className="text-[#16A34A]" size={20} />
        ) : (
          <AlertCircle className="text-amber-500" size={20} />
        )}
      </div>
      <div className="space-y-4">
        <div>
          <div className="text-sm text-[#6B7280] mb-1">Months Covered</div>
          <div className={`text-3xl font-semibold ${isHealthy ? 'text-[#16A34A]' : 'text-amber-600'}`}>
            {monthsCovered.toFixed(1)}
          </div>
        </div>
        <div className="relative h-3 bg-[#E6E9EE] rounded-full overflow-hidden">
          <div
            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
              isHealthy ? 'bg-[#16A34A]' : 'bg-amber-500'
            }`}
            style={{ width: `${Math.min(100, (monthsCovered / targetMonths) * 100)}%` }}
          />
        </div>
        {!isHealthy && (
          <div className="p-3 bg-amber-50 rounded-lg">
            <div className="text-sm font-medium text-amber-700 mb-1">
              Build Your Emergency Fund
            </div>
            <div className="text-xs text-amber-600">
              Target: {targetMonths} months of expenses. You're {targetMonths - monthsCovered} months away.
            </div>
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={onUpdate}
          className="w-full"
          ariaLabel="Update emergency fund"
        >
          Update Fund
        </Button>
      </div>
    </Card>
  );
};

