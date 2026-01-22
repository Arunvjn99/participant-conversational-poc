import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { formatCurrency } from '../utils/format';

interface ProjectionChartProps {
  baseSeries: Array<{ year: number; balance: number }>;
  increaseSeries: Array<{ year: number; balance: number }> | null;
  showIncreaseSeries: boolean;
  projectedBalanceBase: number;
  projectedBalanceIncreased: number | null;
  expectedReturnRate?: number;
  salaryGrowthRate?: number;
}

export const ProjectionChart: React.FC<ProjectionChartProps> = ({
  baseSeries,
  increaseSeries,
  showIncreaseSeries,
  projectedBalanceBase,
  projectedBalanceIncreased,
  expectedReturnRate = 6,
  salaryGrowthRate = 3,
}) => {
  // Format tooltip values
  const formatTooltipValue = (value: number) => {
    return formatCurrency(value, { showCents: false });
  };

  // Custom tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="text-sm font-semibold text-gray-900 mb-2">
            Year {payload[0]?.payload?.year}
          </p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatTooltipValue(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white/92 backdrop-blur-sm rounded-xl border border-white/80 shadow-[0_12px_32px_rgba(11,88,255,0.06)] p-6">
      {/* Header with badges */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-display font-semibold text-gray-900">Projection Chart</h3>
        <div className="flex items-center gap-3">
          {projectedBalanceBase > 0 && (
            <div className="px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-100">
              <span className="text-xs text-gray-600 mr-2">No increase:</span>
              <span className="text-sm font-bold text-[#0A2B6B]">
                {formatCurrency(projectedBalanceBase, { showCents: false })}
              </span>
            </div>
          )}
          {showIncreaseSeries && projectedBalanceIncreased && (
            <div className="px-3 py-1.5 bg-green-50 rounded-lg border border-green-100">
              <span className="text-xs text-gray-600 mr-2">With increase:</span>
              <span className="text-sm font-bold text-[#00B37E]">
                {formatCurrency(projectedBalanceIncreased, { showCents: false })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={baseSeries} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0A2B6B" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#0A2B6B" stopOpacity={0} />
              </linearGradient>
              {showIncreaseSeries && increaseSeries && (
                <linearGradient id="colorIncrease" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00B37E" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00B37E" stopOpacity={0} />
                </linearGradient>
              )}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6E9EE" />
            <XAxis
              dataKey="year"
              stroke="#6B7280"
              fontSize={12}
              tickFormatter={(value) => value.toString()}
            />
            <YAxis
              stroke="#6B7280"
              fontSize={12}
              tickFormatter={(value) => {
                if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
                if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
                return `$${value}`;
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
              formatter={(value) => {
                if (value === 'base') return 'Contribution only';
                if (value === 'increase') return 'Contribution + Annual increase';
                return value;
              }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              name="base"
              stroke="#0A2B6B"
              strokeWidth={2}
              fill="url(#colorBase)"
              dot={false}
            />
            {showIncreaseSeries && increaseSeries && (
              <Area
                type="monotone"
                dataKey="balance"
                name="increase"
                data={increaseSeries}
                stroke="#00B37E"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="url(#colorIncrease)"
                dot={false}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-gray-500 mt-4 text-center">
        Projections are estimates; actual results may vary. Assumes fixed return rate {expectedReturnRate}% and salary growth {salaryGrowthRate}%.
      </p>
    </div>
  );
};

