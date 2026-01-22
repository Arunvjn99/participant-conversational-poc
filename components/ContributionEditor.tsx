import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency } from '../utils/format';

interface ContributionEditorProps {
  contributionPct: number;
  onContributionChange: (value: number) => void;
  annualSalary: number;
  payFrequency: 'weekly' | 'bi-weekly' | 'monthly';
  onPayFrequencyChange: (frequency: 'weekly' | 'bi-weekly' | 'monthly') => void;
  annualIncreaseEnabled: boolean;
  onAnnualIncreaseToggle: (enabled: boolean) => void;
  annualIncreasePct: number;
  onAnnualIncreasePctChange: (value: number) => void;
}

export const ContributionEditor: React.FC<ContributionEditorProps> = ({
  contributionPct,
  onContributionChange,
  annualSalary,
  payFrequency,
  onPayFrequencyChange,
  annualIncreaseEnabled,
  onAnnualIncreaseToggle,
  annualIncreasePct,
  onAnnualIncreasePctChange,
}) => {
  const [showEmployerMatchInfo, setShowEmployerMatchInfo] = useState(false);

  // Calculate per-paycheck amount
  const getPayPeriods = () => {
    switch (payFrequency) {
      case 'weekly':
        return 52;
      case 'bi-weekly':
        return 26;
      case 'monthly':
        return 12;
      default:
        return 26;
    }
  };

  const payPeriods = getPayPeriods();
  const annualContribution = annualSalary * (contributionPct / 100);
  const perPaycheckAmount = annualContribution / payPeriods;

  // Calculate employer match (100% match up to 6% of salary)
  const employerMatchAmount = Math.min(
    annualSalary * 0.06,
    annualContribution
  );

  const handleContributionInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    const clampedValue = Math.max(0, Math.min(100, value));
    onContributionChange(clampedValue);
  };

  return (
    <div className="space-y-6">
      {/* Contribution Percentage Input */}
      <div>
        <label
          htmlFor="contribution-pct"
          className="block text-sm font-semibold text-gray-900 mb-2"
        >
          Contribution Percentage
        </label>
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <input
              id="contribution-pct"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={contributionPct || ''}
              onChange={handleContributionInputChange}
              className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none text-4xl font-bold text-gray-900 font-['Montserrat']"
              placeholder="6"
              aria-describedby="contribution-helper"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-500 pointer-events-none">
              %
            </span>
          </div>

          {/* Pay Frequency Selector */}
          <div className="flex-shrink-0">
            <label htmlFor="pay-frequency" className="sr-only">
              Pay frequency
            </label>
            <select
              id="pay-frequency"
              value={payFrequency}
              onChange={(e) =>
                onPayFrequencyChange(e.target.value as 'weekly' | 'bi-weekly' | 'monthly')
              }
              className="px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none font-semibold text-gray-900 bg-white cursor-pointer"
              aria-label="Select pay frequency"
            >
              <option value="weekly">Weekly</option>
              <option value="bi-weekly">Bi-weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
        <p
          id="contribution-helper"
          className="text-sm text-gray-500 mt-2 font-['Open_Sans']"
        >
          Enter percent of annual salary to contribute
        </p>
        {contributionPct > 0 && (
          <p className="text-sm text-[#0A2B6B] font-semibold mt-1">
            Per-paycheck: {formatCurrency(perPaycheckAmount)}
          </p>
        )}
      </div>

      {/* Contribution Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            You Contribute
          </div>
          <div className="text-xl font-bold text-gray-900">
            {formatCurrency(annualContribution, { showCents: false })}
          </div>
          <div className="text-xs text-gray-500 mt-1">per year</div>
        </div>
        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
          <div className="text-xs text-blue-600 uppercase tracking-wide mb-1">
            Employer Match
          </div>
          <div className="text-xl font-bold text-blue-700">
            {formatCurrency(employerMatchAmount, { showCents: false })}
          </div>
          <div className="text-xs text-blue-600 mt-1">per year</div>
        </div>
      </div>

      {/* Employer Match Insight */}
      <div className="border-t border-gray-200 pt-6">
        <button
          onClick={() => setShowEmployerMatchInfo(!showEmployerMatchInfo)}
          className="flex items-center gap-2 text-sm text-gray-700 hover:text-[#0A2B6B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded-lg p-2 -ml-2"
          aria-expanded={showEmployerMatchInfo}
          aria-label="Toggle employer match explanation"
        >
          <Info size={16} />
          <span className="font-semibold">What this means</span>
          {showEmployerMatchInfo ? (
            <ChevronUp size={16} className="ml-auto" />
          ) : (
            <ChevronDown size={16} className="ml-auto" />
          )}
        </button>
        {showEmployerMatchInfo && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-sm text-gray-700 mb-3">
              Your employer matches your contributions up to 6% of your salary. This means:
            </p>
            <ul className="text-sm text-gray-700 space-y-2 mb-3 list-disc list-inside">
              <li>
                If you contribute 6% of ${formatCurrency(annualSalary, {
                  showCents: false,
                })}, your employer will match 100% of that amount, adding{' '}
                {formatCurrency(employerMatchAmount, { showCents: false })} per year.
              </li>
              <li>
                Employer match is typically subject to vesting schedules. Check with your HR
                department for details.
              </li>
              <li>
                Example: If you contribute 6% of $60,000, employer matches 50% to first 6% →
                $1,800 employer match per year.
              </li>
            </ul>
            <p className="text-xs text-gray-600 italic">
              Note: Actual match rates and vesting schedules vary by employer plan.
            </p>
          </div>
        )}
      </div>

      {/* Annual Increase Section */}
      <div className="border-t border-gray-200 pt-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-display font-bold text-xl text-gray-900">
              Increase your contribution yearly
            </h3>
            <p className="text-sm text-gray-600 font-sans mt-1">
              Automatically increase your contribution each year.
            </p>
          </div>
          <div className="flex flex-col items-end">
            <div
              className={`w-[40px] h-[22px] rounded-full p-0.5 cursor-pointer transition-all duration-300 ${
                annualIncreaseEnabled
                  ? 'bg-gradient-to-r from-[#0A2B6B] to-[#00B37E]'
                  : 'bg-gray-300'
              }`}
              onClick={() => onAnnualIncreaseToggle(!annualIncreaseEnabled)}
              role="switch"
              aria-checked={annualIncreaseEnabled}
              aria-label="Enable annual contribution increase"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onAnnualIncreaseToggle(!annualIncreaseEnabled);
                }
              }}
            >
              <div
                className={`w-[18px] h-[18px] bg-white rounded-full shadow-sm transform transition-transform duration-300 ${
                  annualIncreaseEnabled ? 'translate-x-[18px]' : 'translate-x-0'
                }`}
              />
            </div>
            <span className="text-xs text-gray-500 mt-2 text-right">
              {annualIncreaseEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </div>

        {annualIncreaseEnabled && (
          <div className="pt-2 space-y-2">
            <label
              htmlFor="annual-increase-pct"
              className="block text-xs font-display font-semibold text-gray-700"
            >
              Annual increase (%)
            </label>
            <input
              id="annual-increase-pct"
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={annualIncreasePct || ''}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                const clampedValue = Math.max(0, Math.min(10, value));
                onAnnualIncreasePctChange(clampedValue);
              }}
              className="w-full p-3 bg-white border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none transition-all font-sans"
              placeholder="1"
              aria-describedby="annual-increase-helper"
            />
            <p id="annual-increase-helper" className="text-xs text-gray-500">
              Your contribution percentage will increase by this amount each year.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

