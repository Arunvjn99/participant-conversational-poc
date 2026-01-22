import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface TaxHelperProps {
  onOptimize: () => void;
}

export const TaxHelper: React.FC<TaxHelperProps> = ({ onOptimize }) => {
  return (
    <Card>
      <h2 className="text-xl font-semibold text-gray-900 mb-3">Tax Strategy Helper</h2>
      <p className="text-sm text-[#6B7280] mb-4">
        Optimize your tax savings by balancing Traditional and Roth contributions based on your current and expected future tax brackets.
      </p>
      <Button
        variant="primary"
        size="sm"
        onClick={onOptimize}
        className="w-full"
        ariaLabel="Optimize tax strategy"
      >
        Optimize Tax Strategy
      </Button>
    </Card>
  );
};

