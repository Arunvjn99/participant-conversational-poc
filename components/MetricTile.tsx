import React, { ReactNode } from 'react';

interface MetricTileProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  positive?: boolean;
  warning?: boolean;
  className?: string;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  icon,
  label,
  value,
  subtext,
  positive = false,
  warning = false,
  className = '',
}) => {
  const getValueColor = () => {
    if (warning) return 'text-amber-600';
    if (positive) return 'text-[#00B37E]';
    return 'text-gray-900';
  };

  return (
    <div className={`bg-white rounded-lg p-4 border border-gray-100 metric-tile-hover ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className="text-[#0A2B6B]">{icon}</div>
        <span className="text-sm font-medium text-gray-700">{label}</span>
      </div>
      <p className={`text-2xl font-display font-bold ${getValueColor()}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      {subtext && (
        <p className="text-xs text-gray-500 mt-1">{subtext}</p>
      )}
    </div>
  );
};

