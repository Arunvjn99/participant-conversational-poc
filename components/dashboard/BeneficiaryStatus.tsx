import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface BeneficiaryStatusProps {
  status: 'complete' | 'incomplete';
  onUpdate: () => void;
}

export const BeneficiaryStatus: React.FC<BeneficiaryStatusProps> = ({
  status,
  onUpdate,
}) => {
  const isComplete = status === 'complete';

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Beneficiary Status</h2>
        {isComplete ? (
          <CheckCircle className="text-[#16A34A]" size={20} />
        ) : (
          <XCircle className="text-amber-500" size={20} />
        )}
      </div>
      <div className="space-y-4">
        <div className={`p-4 rounded-lg ${isComplete ? 'bg-[#16A34A]/10' : 'bg-amber-50'}`}>
          <div className={`text-sm font-medium mb-1 ${isComplete ? 'text-[#16A34A]' : 'text-amber-700'}`}>
            {isComplete ? 'Beneficiaries Designated' : 'Action Required'}
          </div>
          <div className={`text-xs ${isComplete ? 'text-[#16A34A]' : 'text-amber-600'}`}>
            {isComplete
              ? 'Your beneficiary information is up to date.'
              : 'Please designate beneficiaries for your retirement accounts.'}
          </div>
        </div>
        <Button
          variant={isComplete ? 'outline' : 'primary'}
          size="sm"
          onClick={onUpdate}
          className="w-full"
          ariaLabel={isComplete ? 'Update beneficiaries' : 'Add beneficiaries'}
        >
          {isComplete ? 'Update Beneficiaries' : 'Add Beneficiaries'}
        </Button>
      </div>
    </Card>
  );
};

