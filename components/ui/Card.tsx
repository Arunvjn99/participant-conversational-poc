import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  role?: string;
  ariaLabel?: string;
  colSpan?: number; // 1-12 for grid column span
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  role,
  ariaLabel,
  colSpan,
}) => {
  const baseClasses = 'bg-white/90 rounded-[12px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-6';
  const interactiveClasses = onClick ? 'cursor-pointer hover:shadow-[0_12px_48px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2' : '';
  
  const colSpanClass = colSpan ? `col-span-${colSpan}` : '';

  const cardContent = (
    <div
      className={`${baseClasses} ${interactiveClasses} ${className}`}
      onClick={onClick}
      role={role}
      aria-label={ariaLabel}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {children}
    </div>
  );

  // If colSpan is provided, wrap in a div with col-span class
  if (colSpan) {
    return (
      <div className={colSpanClass}>
        {cardContent}
      </div>
    );
  }

  return cardContent;
};
