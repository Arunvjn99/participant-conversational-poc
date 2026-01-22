import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface DriftDetectorProps {
  driftPercentage: number;
  onRebalance: () => void;
}

export const DriftDetector: React.FC<DriftDetectorProps> = ({
  driftPercentage,
  onRebalance,
}) => {
  const needsRebalance = driftPercentage > 2;

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Allocation Drift</h2>
        {needsRebalance && (
          <AlertTriangle className="text-amber-500" size={20} />
        )}
      </div>
      <div className="space-y-4">
        <div>
          <div className="text-sm text-[#6B7280] mb-1">Current Drift</div>
          <div className={`text-2xl font-semibold ${needsRebalance ? 'text-amber-600' : 'text-gray-900'}`}>
            {driftPercentage.toFixed(1)}%
          </div>
        </div>
        {needsRebalance ? (
          <div className="p-3 bg-amber-50 rounded-lg">
            <div className="text-sm font-medium text-amber-700 mb-1">
              Rebalancing Recommended
            </div>
            <div className="text-xs text-amber-600">
              Your allocation has drifted more than 2% from your target. Consider rebalancing to maintain your risk profile.
            </div>
          </div>
        ) : (
          <div className="p-3 bg-[#16A34A]/10 rounded-lg">
            <div className="text-xs text-[#16A34A] font-medium">
              Your allocation is within target range
            </div>
          </div>
        )}
        <Button
          variant={needsRebalance ? 'primary' : 'outline'}
          size="sm"
          onClick={onRebalance}
          className="w-full"
          ariaLabel="Rebalance portfolio"
        >
          Rebalance
        </Button>
      </div>
    </Card>
  );
};

