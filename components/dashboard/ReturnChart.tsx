import React, { useState, useEffect } from 'react';
import { Toggle } from '../ui/Toggle';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { generateReturnInsight } from '../../lib/aiInsights';

interface ReturnChartProps {
  returns: {
    '5Y'?: number[];
    '1Y'?: number[];
    '6M'?: number[];
  };
}

interface Insight {
  insight: string;
  confidence: number;
  action: string;
}

export const ReturnChart: React.FC<ReturnChartProps> = ({ returns }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'5Y' | '1Y' | '6M'>('1Y');
  const [insight, setInsight] = useState<Insight | null>(null);

  // Generate insight when period changes
  useEffect(() => {
    const newInsight = generateReturnInsight(returns);
    setInsight(newInsight);
    console.log('AI Insight generated:', newInsight);
  }, [selectedPeriod, returns]);

  const data = returns[selectedPeriod]?.map((value, index) => ({
    period: index + 1,
    value,
  })) || [];

  const formatCurrency = (value: number) => `$${(value / 1000).toFixed(0)}k`;

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 75) return 'bg-green-100 text-green-800';
    if (confidence >= 50) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="w-full bg-white rounded-[12px] p-4 sm:p-6 shadow-[0_10px_40px_rgba(0,0,0,0.08)] min-h-[380px] max-h-[480px] flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-semibold text-gray-900">Rate of Return</h2>
        <div className="mt-2">
          <Toggle
            options={['5Y', '1Y', '6M']}
            selected={selectedPeriod}
            onChange={(value) => setSelectedPeriod(value as '5Y' | '1Y' | '6M')}
            ariaLabel="Select time period"
          />
        </div>
      </div>
      
      {/* Chart Area - Fixed Height */}
      <div className="flex-1 min-h-0 mb-4">
        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0A2B6B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0A2B6B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" vertical={false} />
              <XAxis 
                dataKey="period" 
                stroke="#6B7280" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 11 }}
              />
              <YAxis 
                stroke="#6B7280" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 11 }}
                tickFormatter={formatCurrency} 
              />
              <Tooltip
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Balance']}
                contentStyle={{ backgroundColor: 'white', border: '1px solid #E6E7EB', borderRadius: '8px', padding: '8px' }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0A2B6B"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorValue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insight Section */}
      {insight && (
        <div className="mt-auto pt-4 border-t border-gray-100">
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            {insight.insight}
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm text-gray-700 mb-2" aria-live="polite">
                {insight.insight}
              </p>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getConfidenceColor(insight.confidence)}`}>
                  {insight.confidence}% fit
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                console.log('Action clicked:', insight.action);
                // In production, this would trigger navigation or modal
              }}
              className="px-3 py-2 bg-[#0A2B6B] text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 whitespace-nowrap"
              aria-label={`Suggested action: ${insight.action}`}
            >
              {insight.action}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
