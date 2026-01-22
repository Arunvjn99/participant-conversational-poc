import React, { useState } from 'react';
import { X, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercent } from '../utils/format';
import { postSimulate } from '../hooks/useApi';

interface GoalSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAge: number;
  retirementAge: number;
  salary: number;
  existingSavings: number;
  currentContributionRate: number;
  onApply: (data: any) => void;
}

export const GoalSimulatorModal: React.FC<GoalSimulatorModalProps> = ({
  isOpen,
  onClose,
  currentAge,
  retirementAge,
  salary,
  existingSavings,
  currentContributionRate,
  onApply,
}) => {
  const [contributionRate, setContributionRate] = useState(currentContributionRate);
  const [investmentMix, setInvestmentMix] = useState('Balanced');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const response = await postSimulate({
        contributionRate,
        investmentMix,
        currentAge,
        retirementAge,
        salary,
        existingSavings,
      });
      setResults(response.data);
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setContributionRate(currentContributionRate);
    setInvestmentMix('Balanced');
    setResults(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-5 flex items-center justify-between backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
              <TrendingUp className="text-[#0A2B6B]" size={24} />
            </div>
            <h2 className="text-xl font-display font-semibold text-gray-900">Goal Simulator</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Controls */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-display font-semibold text-gray-900 mb-3">
                  Contribution Rate: {contributionRate}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.25"
                  value={contributionRate}
                  onChange={(e) => setContributionRate(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0A2B6B] focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1.5">
                  <span>0%</span>
                  <span>20%</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-display font-semibold text-gray-900 mb-3">
                  Investment Mix
                </label>
                <select
                  value={investmentMix}
                  onChange={(e) => setInvestmentMix(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none transition-colors"
                >
                  <option value="Conservative">Conservative</option>
                  <option value="Balanced">Balanced</option>
                  <option value="Aggressive">Aggressive</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSimulate}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-[#0A2B6B] text-white font-display font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 shadow-sm hover:shadow-md"
                >
                  {loading ? 'Simulating...' : 'Simulate'}
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 border-2 border-gray-200 text-gray-700 font-display font-semibold rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Results */}
            <div className="space-y-6">
              {results ? (
                <>
                  <div className="bg-gradient-to-br from-blue-50/80 to-teal-50/60 rounded-xl p-6 border border-white/50">
                    <h3 className="text-lg font-display font-semibold text-gray-900 mb-5">Projected Results</h3>
                    <div className="space-y-5">
                      <div>
                        <p className="text-sm text-gray-600 mb-1.5">Projected Balance</p>
                        <p className="text-3xl font-display font-bold text-gray-900">
                          {formatCurrency(results.projectedBalance, { showCents: false })}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-1.5">Monthly Income</p>
                          <p className="text-xl font-display font-bold text-gray-900">
                            {formatCurrency(results.monthlyIncome)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1.5">Replacement Rate</p>
                          <p className="text-xl font-display font-bold text-[#00B37E]">
                            {formatPercent(results.replacementRate)}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1.5">Readiness Score</p>
                        <p className="text-2xl font-display font-bold text-[#0A2B6B]">
                          {results.readinessScore}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onApply({
                        contributionRate,
                        investmentMix,
                        ...results,
                      });
                      onClose();
                    }}
                    className="w-full px-6 py-3.5 bg-[#00B37E] text-white font-display font-semibold rounded-lg hover:bg-teal-600 transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[#00B37E] focus:ring-offset-2 shadow-sm hover:shadow-md"
                  >
                    Apply to My Plan
                  </button>
                </>
              ) : (
                <div className="bg-gray-50/80 rounded-xl p-12 text-center border border-gray-100">
                  <TrendingUp className="text-gray-400 mx-auto mb-4" size={48} />
                  <p className="text-gray-600">Click "Simulate" to see projections</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
