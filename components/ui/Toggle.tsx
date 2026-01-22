import React from 'react';

interface ToggleProps {
  options: string[];
  selected: string;
  onChange: (value: string) => void;
  className?: string;
  ariaLabel?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  options,
  selected,
  onChange,
  className = '',
  ariaLabel,
}) => {
  return (
    <div
      className={`inline-flex rounded-lg bg-[#F6F8FA] p-1 ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 ${
            selected === option
              ? 'bg-white text-[#0A2B6B] shadow-sm'
              : 'text-[#6B7280] hover:text-gray-900'
          }`}
          role="tab"
          aria-selected={selected === option}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

