import React from 'react';

interface GridContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const GridContainer: React.FC<GridContainerProps> = ({ children, className = '' }) => {
  return (
    <div className={`max-w-[1440px] mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 ${className}`}>
      {children}
    </div>
  );
};

