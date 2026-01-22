import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface Transaction {
  id: string;
  date: string;
  type: string;
  amount: number;
  plan?: string;
}

interface TransactionsListProps {
  transactions: Transaction[];
  onViewAll: () => void;
}

export const TransactionsList: React.FC<TransactionsListProps> = ({
  transactions,
  onViewAll,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getTransactionColor = (type: string) => {
    if (type.includes('Contribution') || type.includes('Match')) {
      return 'text-[#16A34A]';
    }
    if (type.includes('Gain') || type.includes('Dividend')) {
      return 'text-[#0A2B6B]';
    }
    return 'text-gray-900';
  };

  const isPositive = (type: string) => {
    return type.includes('Contribution') || type.includes('Match') || type.includes('Gain') || type.includes('Dividend');
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Recent Transactions</h2>
        <Button variant="ghost" size="sm" onClick={onViewAll}>
          See All
        </Button>
      </div>
      <div className="space-y-3">
        {transactions.slice(0, 5).map((transaction) => (
          <div
            key={transaction.id}
            className="flex items-center justify-between p-3 hover:bg-[#F6F8FA] rounded-lg transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isPositive(transaction.type) ? 'bg-[#16A34A]/10' : 'bg-gray-100'}`}>
                {isPositive(transaction.type) ? (
                  <ArrowUpRight className={getTransactionColor(transaction.type)} size={16} />
                ) : (
                  <ArrowDownRight className="text-gray-600" size={16} />
                )}
              </div>
              <div>
                <div className="font-medium text-gray-900">{transaction.type}</div>
                <div className="text-sm text-[#6B7280]">
                  {formatDate(transaction.date)}
                  {transaction.plan && ` • ${transaction.plan}`}
                </div>
              </div>
            </div>
            <div className={`font-semibold ${getTransactionColor(transaction.type)}`}>
              {isPositive(transaction.type) ? '+' : ''}${transaction.amount.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

