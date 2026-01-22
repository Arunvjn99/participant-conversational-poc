import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { DonutChart, DonutSegment } from '../ui/DonutChart';
import { Modal } from '../ui/Modal';
import { projectRetirement, RetirementInputs } from '../../lib/retirementCalculator';

interface GoalSimulatorProps {
  currentAge: number;
  retirementAge: number;
  currentBalance: number;
  salary: number;
  contributionPct: number;
  expectedReturnRate: number;
  targetRetirementIncome: number;
  socialSecurityEstimate: number;
  otherIncome: number;
}

export const GoalSimulator: React.FC<GoalSimulatorProps> = ({
  currentAge,
  retirementAge,
  currentBalance,
  salary,
  contributionPct,
  expectedReturnRate,
  targetRetirementIncome,
  socialSecurityEstimate,
  otherIncome,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [simContributionPct, setSimContributionPct] = useState(contributionPct);
  const [simEquityPct, setSimEquityPct] = useState(60);

  // Calculate current projection
  const currentProjection = projectRetirement({
    currentAge,
    retirementAge,
    currentBalance,
    salary,
    contributionPct,
    expectedReturnRate,
  });

  // Calculate simulated projection
  const simReturnRate = expectedReturnRate + (simEquityPct - 60) * 0.001; // Adjust return based on equity %
  const simProjection = projectRetirement({
    currentAge,
    retirementAge,
    currentBalance,
    salary,
    contributionPct: simContributionPct,
    expectedReturnRate: simReturnRate,
  });

  // Calculate income sources
  const planIncome = simProjection.projectedAnnualIncome;
  const totalIncome = planIncome + socialSecurityEstimate + otherIncome;
  const shortfall = Math.max(0, targetRetirementIncome - totalIncome);
  const coverage = Math.min(100, (totalIncome / targetRetirementIncome) * 100);

  const segments: DonutSegment[] = [
    { label: 'Plan Income', value: planIncome, color: '#0A2B6B' },
    { label: 'Social Security', value: socialSecurityEstimate, color: '#00B37E' },
    { label: 'Other Income', value: otherIncome, color: '#F59E0B' },
    { label: 'Shortfall', value: shortfall, color: '#EF4444' },
  ].filter(seg => seg.value > 0);

  return (
    <>
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Retirement Goal Simulator</h2>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            ariaLabel="Simulate improvements"
          >
            Simulate Improvements
          </Button>
        </div>
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <DonutChart
            segments={segments}
            centerValue={`${Math.round(coverage)}%`}
            centerLabel="Covered"
            size={200}
            ariaLabel={`Retirement goal coverage: ${Math.round(coverage)}%`}
          />
          <div className="flex-1 space-y-2">
            {segments.map((segment, index) => (
              <div key={index} className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: segment.color }}
                />
                <div className="flex-1 flex justify-between items-center">
                  <span className="text-sm text-gray-700">{segment.label}</span>
                  <span className="text-sm font-semibold text-gray-900">
                    ${segment.value.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 p-4 bg-[#F6F8FA] rounded-lg">
          <div className="text-sm text-[#6B7280] mb-1">Current Projection</div>
          <div className="text-lg font-semibold text-gray-900">
            ${currentProjection.projectedBalance.toLocaleString()} at retirement
          </div>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Simulate Improvements"
        ariaLabel="Retirement goal simulation modal"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contribution Percentage: {simContributionPct}%
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={simContributionPct}
              onChange={(e) => setSimContributionPct(Number(e.target.value))}
              className="w-full"
              aria-label="Adjust contribution percentage"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Equity Allocation: {simEquityPct}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={simEquityPct}
              onChange={(e) => setSimEquityPct(Number(e.target.value))}
              className="w-full"
              aria-label="Adjust equity allocation"
            />
          </div>
          <div className="p-4 bg-[#F6F8FA] rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-[#6B7280]">Projected Balance:</span>
              <span className="font-semibold text-gray-900">
                ${simProjection.projectedBalance.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[#6B7280]">Annual Income:</span>
              <span className="font-semibold text-gray-900">
                ${simProjection.projectedAnnualIncome.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[#6B7280]">Coverage:</span>
              <span className="font-semibold text-gray-900">
                {Math.round(coverage)}%
              </span>
            </div>
            {shortfall > 0 && (
              <div className="flex justify-between text-red-500">
                <span className="text-sm">Shortfall:</span>
                <span className="font-semibold">${shortfall.toLocaleString()}</span>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              variant="primary"
              onClick={() => {
                // In real app, save simulation and update dashboard
                setIsModalOpen(false);
              }}
              className="flex-1"
            >
              Apply Changes
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

