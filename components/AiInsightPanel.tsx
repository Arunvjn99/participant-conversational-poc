import React, { useState, useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { formatCurrency, formatPercent } from '../utils/format';
import { fetchAIInsights, getInsightExplanation, AIContext } from '../services/ai';

interface AIInsight {
  id: string;
  title: string;
  confidence: number;
  rationale: string;
  delta: Record<string, number>;
  impact: 'high' | 'medium' | 'low';
  explanation?: string;
}

interface AiInsightPanelProps {
  context: AIContext;
}

export const AiInsightPanel: React.FC<AiInsightPanelProps> = ({ context }) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showExplainModal, setShowExplainModal] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string>('');

  useEffect(() => {
    loadInsights();
  }, [context]);

  const loadInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAIInsights(context);
      setInsights(data.slice(0, 3));
    } catch (err) {
      setError('Failed to load insights');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExplain = async (insightId: string) => {
    setShowExplainModal(insightId);
    try {
      const exp = await getInsightExplanation(insightId, context);
      setExplanation(exp);
    } catch (err) {
      setExplanation('Explanation not available');
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  if (loading) {
    return (
      <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
            <Sparkles className="text-[#0A2B6B]" size={20} />
          </div>
          <h3 className="text-lg font-display font-semibold text-gray-900">AI Insights</h3>
        </div>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0A2B6B] mx-auto"></div>
          <p className="text-sm text-gray-600 mt-2">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
            <Sparkles className="text-[#0A2B6B]" size={20} />
          </div>
          <h3 className="text-lg font-display font-semibold text-gray-900">AI Insights</h3>
        </div>
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <button
          onClick={loadInsights}
          className="px-4 py-2 text-sm bg-[#0A2B6B] text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] sticky top-24">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
            <Sparkles className="text-[#0A2B6B]" size={20} />
          </div>
          <h3 className="text-lg font-display font-semibold text-gray-900">AI Insights</h3>
        </div>
        <p className="text-xs text-gray-500 mb-6">
          Calculated projection + AI commentary
        </p>

        <div className="space-y-4">
          {insights.map((insight, index) => (
            <div
              key={insight.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-[#0A2B6B] transition-colors bg-white/50"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-gray-400">#{index + 1}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${getImpactColor(insight.impact)}`}>
                      {insight.impact.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="font-display font-semibold text-gray-900 mb-1.5">{insight.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{insight.rationale}</p>
                </div>
                <div className="text-right ml-3">
                  <span className="text-xs font-semibold text-[#0A2B6B]">
                    {insight.confidence}%
                  </span>
                  <p className="text-xs text-gray-400">confidence</p>
                </div>
              </div>

              {/* Delta values */}
              {Object.keys(insight.delta).length > 0 && (
                <div className="bg-gray-50/80 rounded-lg p-3 mb-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(insight.delta).map(([key, value]) => (
                      <div key={key}>
                        <span className="text-gray-600 capitalize">{key}:</span>{' '}
                        <span className="font-semibold text-gray-900">
                          {typeof value === 'number' && value > 1000
                            ? formatCurrency(value)
                            : typeof value === 'number' && value < 0
                            ? formatPercent(value)
                            : value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => console.log('Apply insight:', insight.id)}
                  className="flex-1 px-3 py-2 text-sm bg-[#0A2B6B] text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 font-medium"
                >
                  Apply
                </button>
                <button
                  onClick={() => handleExplain(insight.id)}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 font-medium"
                >
                  Explain
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Explanation Modal */}
      {showExplainModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-display font-semibold text-gray-900">Insight Explanation</h3>
              <button
                onClick={() => {
                  setShowExplainModal(null);
                  setExplanation('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-blue-50/80 border border-blue-200/50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-700 leading-relaxed">{explanation || 'Loading explanation...'}</p>
            </div>

            <div className="bg-gray-50/80 rounded-lg p-4 mb-4">
              <p className="text-xs text-gray-600 mb-2 font-semibold">Note:</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Numbers are calculated using deterministic financial models. The explanation text is generated by AI to help you understand the recommendation.
              </p>
            </div>

            <button
              onClick={() => {
                setShowExplainModal(null);
                setExplanation('');
              }}
              className="w-full px-4 py-2.5 bg-[#0A2B6B] text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
