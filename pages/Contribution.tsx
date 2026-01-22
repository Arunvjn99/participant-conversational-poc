import React, { useState, useEffect } from 'react';
import { Button, Card } from '../components/UIComponents';
import { ContributionEditor } from '../components/ContributionEditor';
import { ProjectionChart } from '../components/ProjectionChart';
import { useSimulation } from '../hooks/useSimulation';
import { useWizardAnswers } from '../hooks/useWizardAnswers';

interface ContributionProps {
  contributionRate: number;
  onContributionChange: (rate: number) => void;
  annualIncreaseEnabled: boolean;
  onAnnualIncreaseToggle: (enabled: boolean) => void;
  annualIncreasePct: number;
  onAnnualIncreasePctChange: (value: number) => void;
  onNext: () => void;
  userProfile?: {
    currentAge: number;
    retirementAge: number;
    annualSalary: number;
    riskTolerance?: 'Conservative' | 'Moderate' | 'Aggressive' | 'AI';
  };
}

export const Contribution: React.FC<ContributionProps> = ({
  contributionRate,
  onContributionChange,
  annualIncreaseEnabled,
  onAnnualIncreaseToggle,
  annualIncreasePct,
  onAnnualIncreasePctChange,
  onNext,
  userProfile,
}) => {
  const wizardAnswers = useWizardAnswers();
  const [payFrequency, setPayFrequency] = useState<'weekly' | 'bi-weekly' | 'monthly'>('bi-weekly');
  const [showIncreaseInChart, setShowIncreaseInChart] = useState(annualIncreaseEnabled);

  // Get user data from props or wizard answers
  const currentAge = userProfile?.currentAge || wizardAnswers?.currentAge || 30;
  const retirementAge = userProfile?.retirementAge || wizardAnswers?.retirementAge || 65;
  const annualSalary = userProfile?.annualSalary || wizardAnswers?.salary || 85000;
  const riskTolerance = userProfile?.riskTolerance || 'Moderate';

  const { simulate, loading, result } = useSimulation();

  // Run simulation when inputs change
  useEffect(() => {
    const runSimulation = async () => {
      await simulate({
        currentAge,
        retirementAge,
        contributionPct: contributionRate,
        allocationMix: riskTolerance === 'AI' ? 'Balanced' : riskTolerance,
        currentSalary: annualSalary,
        annualIncreasePct: annualIncreaseEnabled ? annualIncreasePct : 0,
        expectedReturnRate: 0.06, // 6% default
        salaryGrowthRate: 0.03, // 3% default
      });
    };

    runSimulation();
  }, [
    currentAge,
    retirementAge,
    contributionRate,
    annualSalary,
    annualIncreaseEnabled,
    annualIncreasePct,
    riskTolerance,
    simulate,
  ]);

  // Sync chart toggle with annual increase toggle
  useEffect(() => {
    setShowIncreaseInChart(annualIncreaseEnabled);
  }, [annualIncreaseEnabled]);

  const handleSimulate = async () => {
    await simulate({
      currentAge,
      retirementAge,
      contributionPct: contributionRate,
      allocationMix: riskTolerance === 'AI' ? 'Balanced' : riskTolerance,
      currentSalary: annualSalary,
      annualIncreasePct: annualIncreaseEnabled ? annualIncreasePct : 0,
      expectedReturnRate: 0.06,
      salaryGrowthRate: 0.03,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h2 className="text-3xl font-display font-bold mb-2">Contribution Rate</h2>
        <p className="text-gray-500">How much of your paycheck do you want to save?</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Column: Contribution Editor */}
        <div className="space-y-6">
          <Card className="p-8" style={{ borderRadius: '12px', boxShadow: '0 12px 32px rgba(11,88,255,0.06)' }}>
            <ContributionEditor
              contributionPct={contributionRate}
              onContributionChange={onContributionChange}
              annualSalary={annualSalary}
              payFrequency={payFrequency}
              onPayFrequencyChange={setPayFrequency}
              annualIncreaseEnabled={annualIncreaseEnabled}
              onAnnualIncreaseToggle={onAnnualIncreaseToggle}
              annualIncreasePct={annualIncreasePct}
              onAnnualIncreasePctChange={onAnnualIncreasePctChange}
            />
          </Card>

          {/* Quick Presets */}
          <div className="flex gap-4">
            <button
              onClick={() => onContributionChange(8)}
              className="bg-white px-4 py-2 rounded-lg border border-gray-200 text-sm flex items-center gap-2 cursor-pointer hover:border-[#0A2B6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
            >
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Safe: 8%
            </button>
            <button
              onClick={() => onContributionChange(15)}
              className="bg-white px-4 py-2 rounded-lg border border-gray-200 text-sm flex items-center gap-2 cursor-pointer hover:border-[#0A2B6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
            >
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              Aggressive: 15%
            </button>
          </div>

          <Button
            onClick={onNext}
            className="w-full justify-center"
          >
            Next: Investments
          </Button>
        </div>

        {/* Right Column: Projection Chart */}
        <div className="space-y-6">
          {result && (
            <>
              {/* Chart Toggle */}
              <div className="flex items-center justify-between bg-white/92 backdrop-blur-sm rounded-xl border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] p-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showIncreaseInChart}
                    onChange={(e) => setShowIncreaseInChart(e.target.checked)}
                    disabled={!annualIncreaseEnabled}
                    className="w-4 h-4 text-[#0A2B6B] border-gray-300 rounded focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <span className={`text-sm font-medium ${!annualIncreaseEnabled ? 'text-gray-400' : 'text-gray-700'}`}>
                    Include contribution annual increase in chart
                  </span>
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSimulate}
                  disabled={loading}
                >
                  {loading ? 'Simulating...' : 'Simulate'}
                </Button>
              </div>

              {/* Projection Chart */}
              <ProjectionChart
                baseSeries={result.baseSeries}
                increaseSeries={result.increaseSeries}
                showIncreaseSeries={showIncreaseInChart && annualIncreaseEnabled}
                projectedBalanceBase={result.projectedBalanceBase}
                projectedBalanceIncreased={result.projectedBalanceIncreased}
                expectedReturnRate={6}
                salaryGrowthRate={3}
              />
            </>
          )}

          {loading && !result && (
            <div className="bg-white/92 backdrop-blur-sm rounded-xl border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A2B6B] mx-auto mb-4"></div>
              <p className="text-gray-600">Calculating projections...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

