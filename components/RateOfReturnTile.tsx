import React from 'react';
import { TrendingUp, Info } from 'lucide-react';
import { formatPercent } from '../utils/format';

interface RateOfReturnTileProps {
  ytd: number;
  oneYear: number;
  threeYear: number;
  annualized: number;
  sparkline: Array<{ date: string; value: number }>;
  netOfFees?: number;
  contributions?: number;
}

export const RateOfReturnTile: React.FC<RateOfReturnTileProps> = ({
  ytd,
  oneYear,
  threeYear,
  annualized,
  sparkline,
}) => {
  // Simple sparkline visualization
  const maxValue = Math.max(...sparkline.map(p => p.value));
  const minValue = Math.min(...sparkline.map(p => p.value));
  const range = maxValue - minValue;

  return (
    <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
            <TrendingUp className="text-[#0A2B6B]" size={20} />
          </div>
          <h3 className="text-lg font-display font-semibold text-gray-900">Rate of Return</h3>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div>
          <p className="text-xs text-gray-500 mb-1.5 font-medium">YTD</p>
          <p className="text-2xl font-display font-bold text-gray-900">{formatPercent(ytd)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1.5 font-medium">1 Year</p>
          <p className="text-2xl font-display font-bold text-gray-900">{formatPercent(oneYear)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1.5 font-medium">3 Year</p>
          <p className="text-2xl font-display font-bold text-gray-900">{formatPercent(threeYear)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1.5 font-medium">Annualized</p>
          <p className="text-2xl font-display font-bold text-[#00B37E]">{formatPercent(annualized)}</p>
        </div>
      </div>

      {/* Sparkline placeholder - refined */}
      <div className="h-20 bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-lg p-4 flex items-end gap-1 border border-gray-100">
        {sparkline.map((point, index) => {
          const height = range > 0 ? ((point.value - minValue) / range) * 100 : 50;
          return (
            <div
              key={index}
              className="flex-1 bg-gradient-to-t from-[#0A2B6B] via-[#0A2B6B]/80 to-[#00B37E] rounded-t transition-all hover:opacity-80 min-h-[4px]"
              style={{ height: `${Math.max(height, 4)}%` }}
              title={`${point.date}: $${point.value.toLocaleString()}`}
            />
          );
        })}
      </div>
    </div>
  );
};
