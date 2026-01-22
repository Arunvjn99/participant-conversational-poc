import React, { useEffect, useState } from 'react';
import { heroTokens } from '../styles/hero-tokens';

interface DonutReadinessProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  variant?: 'ontrack' | 'attention' | 'atrisk';
  className?: string;
}

export const DonutReadiness: React.FC<DonutReadinessProps> = ({
  value,
  size = 140,
  strokeWidth = 12,
  variant = 'ontrack',
  className = '',
}) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const stepTime = duration / steps;
    const increment = value / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setAnimatedValue(Math.min(value, increment * currentStep));
      if (currentStep >= steps) {
        clearInterval(interval);
        setAnimatedValue(value);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [value]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;
  const center = size / 2;

  const variantConfig = heroTokens.colors[variant];

  // Create gradient ID unique to this instance
  const gradientId = `donut-gradient-${variant}`;

  return (
    <div className={`relative ${className}`} role="img" aria-label={`Readiness: ${Math.round(value)} out of 100`}>
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            {variant === 'ontrack' && (
              <>
                <stop offset="0%" stopColor="#0A2B6B" />
                <stop offset="100%" stopColor="#00B37E" />
              </>
            )}
            {variant === 'attention' && (
              <>
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#F97316" />
              </>
            )}
            {variant === 'atrisk' && (
              <>
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#DC2626" />
              </>
            )}
          </linearGradient>
        </defs>
        
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200"
        />
        
        {/* Animated progress circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="donut-path transition-all duration-1500 ease-out"
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-display font-bold text-gray-900">
          {Math.round(animatedValue)}
        </span>
        <span className="text-sm text-gray-600 font-medium mt-1">Readiness</span>
      </div>
      
      {/* Screen reader text */}
      <span className="sr-only">
        Readiness score: {Math.round(value)} out of 100
      </span>
    </div>
  );
};

