import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface RiskMeterProps {
  riskLevel: 'conservative' | 'moderate' | 'aggressive';
  onEditPreferences: () => void;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({
  riskLevel,
  onEditPreferences,
}) => {
  const riskConfig = {
    conservative: { label: 'Conservative', value: 20, color: '#16A34A' },
    moderate: { label: 'Moderate', value: 50, color: '#0A2B6B' },
    aggressive: { label: 'Aggressive', value: 80, color: '#F59E0B' },
  };

  const config = riskConfig[riskLevel];

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Risk Level</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={onEditPreferences}
          ariaLabel="Edit risk preferences"
        >
          Edit Preferences
        </Button>
      </div>
      <div className="space-y-4">
        <div className="relative h-4 bg-gradient-to-r from-[#16A34A] via-[#0A2B6B] to-[#F59E0B] rounded-full">
          <div
            className="absolute top-0 h-4 rounded-full"
            style={{
              width: `${config.value}%`,
              backgroundColor: config.color,
            }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-4 border-white shadow-lg"
            style={{
              left: `calc(${config.value}% - 12px)`,
              backgroundColor: config.color,
            }}
          />
        </div>
        <div className="text-center">
          <div className="text-2xl font-semibold text-gray-900">{config.label}</div>
          <div className="text-sm text-[#6B7280] mt-1">Your current risk profile</div>
        </div>
      </div>
    </Card>
  );
};
