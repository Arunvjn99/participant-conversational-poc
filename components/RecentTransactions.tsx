import React, { useState, useMemo } from 'react';
import { Download, Filter, MoreVertical } from 'lucide-react';
import { formatCurrency, formatDateShort } from '../utils/format';

interface Transaction {
  id: string;
  date: string;
  type: 'contribution' | 'match' | 'transfer' | 'withdrawal';
  amount: number;
  source: string;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
  onFilterChange?: (filters: { type?: string }) => void;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  transactions,
  onFilterChange,
}) => {
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showMenu, setShowMenu] = useState<string | null>(null);

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'all') return transactions;
    return transactions.filter(t => t.type === typeFilter);
  }, [transactions, typeFilter]);

  const handleExport = () => {
    const headers = ['Date', 'Type', 'Amount', 'Source'];
    const rows = filteredTransactions.map(t => [
      formatDateShort(t.date),
      t.type.charAt(0).toUpperCase() + t.type.slice(1),
      formatCurrency(t.amount),
      t.source,
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'contribution':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'match':
        return 'bg-green-50 text-green-700 border-green-100';
      case 'transfer':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  return (
    <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-display font-semibold text-gray-900">Recent Transactions</h3>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
          aria-label="Export to CSV"
        >
          <Download size={16} />
          Export
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
        <Filter size={16} className="text-gray-400" />
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            onFilterChange?.({ type: e.target.value === 'all' ? undefined : e.target.value });
          }}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none transition-colors"
        >
          <option value="all">All Types</option>
          <option value="contribution">Contributions</option>
          <option value="match">Employer Match</option>
          <option value="transfer">Transfers</option>
          <option value="withdrawal">Withdrawals</option>
        </select>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {filteredTransactions.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No transactions found</p>
        ) : (
          filteredTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 hover:bg-gray-50/50 rounded-lg transition-colors group"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${getTypeColor(transaction.type)}`}>
                  {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{transaction.source}</p>
                  <p className="text-sm text-gray-500">{formatDateShort(transaction.date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-display font-semibold text-gray-900">{formatCurrency(transaction.amount)}</p>
                </div>
              </div>

              <button
                onClick={() => setShowMenu(showMenu === transaction.id ? null : transaction.id)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                aria-label="Transaction actions"
              >
                <MoreVertical size={16} className="text-gray-600" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
