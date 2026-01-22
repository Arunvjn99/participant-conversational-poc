import React from 'react';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerValue: string | number;
  centerLabel?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
  ariaLabel?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  centerValue,
  centerLabel,
  size = 200,
  strokeWidth = 20,
  className = '',
  ariaLabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);

  let currentOffset = 0;

  const segmentsWithPaths = segments.map((segment) => {
    const percentage = (segment.value / total) * 100;
    const strokeDasharray = (percentage / 100) * circumference;
    const strokeDashoffset = circumference - (currentOffset / total) * circumference;
    const offset = currentOffset;
    currentOffset += segment.value;

    return {
      ...segment,
      strokeDasharray,
      strokeDashoffset,
      percentage,
      offset,
    };
  });

  const centerX = size / 2;
  const centerY = size / 2;

  return (
    <div className={`relative ${className}`} role="img" aria-label={ariaLabel}>
      <svg width={size} height={size} className="transform -rotate-90">
        {segmentsWithPaths.map((seg, index) => (
          <circle
            key={index}
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={seg.strokeDasharray}
            strokeDashoffset={seg.strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-3xl font-semibold text-gray-900">
          {typeof centerValue === 'number' ? centerValue.toLocaleString() : centerValue}
        </div>
        {centerLabel && (
          <div className="text-sm text-[#6B7280] mt-1">{centerLabel}</div>
        )}
      </div>
    </div>
  );
};

