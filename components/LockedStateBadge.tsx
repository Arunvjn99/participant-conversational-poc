import React from 'react';
import { Lock } from 'lucide-react';

interface LockedStateBadgeProps {
  className?: string;
}

export const LockedStateBadge: React.FC<LockedStateBadgeProps> = ({ className = '' }) => {
  return (
    <div className={`flex items-center gap-2 text-sm text-gray-500 ${className}`}>
      <Lock size={16} />
      <span>Locked</span>
    </div>
  );
};

