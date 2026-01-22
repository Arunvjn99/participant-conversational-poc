import React, { useState } from 'react';

interface GoalProgressBarProps {
  percent: number; // 0-100
  label?: string;
  className?: string;
}

export const GoalProgressBar: React.FC<GoalProgressBarProps> = ({
  percent,
  label = 'Goal Progress',
  className = '',
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const clampedPercent = Math.min(100, Math.max(0, percent));

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-600 font-semibold">{Math.round(clampedPercent)}%</span>
      </div>
      <div
        className="relative h-3 bg-gray-200 rounded-full overflow-hidden"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        role="progressbar"
        aria-valuenow={clampedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${Math.round(clampedPercent)}%`}
      >
        <div
          className="h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] progress-bar-fill rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${clampedPercent}%` }}
        />
        
        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap z-10">
            {Math.round(clampedPercent)}% of goal achieved
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
              <div className="border-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

