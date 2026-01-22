import React from 'react';

interface MetricTileProps {
  label: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  label,
  value,
  subtext,
  trend,
  className = '',
}) => {
  const trendColors = {
    up: 'text-[#16A34A]',
    down: 'text-red-500',
    neutral: 'text-gray-600',
  };

  return (
    <div className={`bg-white rounded-xl p-4 border border-[#E6E9EE] ${className}`}>
      <div className="text-sm text-[#6B7280] mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${trend ? trendColors[trend] : 'text-gray-900'}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      {subtext && (
        <div className="text-xs text-[#6B7280] mt-1">{subtext}</div>
      )}
    </div>
  );
};

