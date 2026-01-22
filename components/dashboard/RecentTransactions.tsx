import React, { useState } from 'react';
import { Search, Filter, ArrowDownUp, ArrowUpRight, ArrowDownRight, Calendar, Tag } from 'lucide-react';

interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  merchant: string;
  category: string;
  amount: number;
  date: string;
  runningBalance: number;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
  onViewAll: () => void;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  transactions,
  onViewAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'merchant'>('date');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Filter and sort transactions
  const filteredTransactions = transactions
    .filter((txn) => {
      const matchesSearch = txn.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           txn.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || txn.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'amount':
          return Math.abs(b.amount) - Math.abs(a.amount);
        case 'merchant':
          return a.merchant.localeCompare(b.merchant);
        default:
          return 0;
      }
    });

  const categories = Array.from(new Set(transactions.map(t => t.category)));

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Loan': 'bg-red-50 text-red-700 border-red-200',
      'Dividend': 'bg-green-50 text-green-700 border-green-200',
      'Match': 'bg-blue-50 text-blue-700 border-blue-200',
      'Fee': 'bg-gray-50 text-gray-700 border-gray-200',
      'Contribution': 'bg-purple-50 text-purple-700 border-purple-200',
    };
    return colors[category] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <div className="w-full bg-white/90 rounded-[12px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Recent Transactions</h2>
        <button
          onClick={onViewAll}
          className="text-sm font-semibold text-[#0A2B6B] hover:text-blue-700 hover:underline transition-colors"
        >
          See all
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] text-sm"
          />
        </div>

        {/* Sort Dropdown */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'amount' | 'merchant')}
            className="appearance-none pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] text-sm cursor-pointer bg-white"
          >
            <option value="date">Sort by Date</option>
            <option value="amount">Sort by Amount</option>
            <option value="merchant">Sort by Merchant</option>
          </select>
          <ArrowDownUp className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
        </div>

        {/* Filter Dropdown */}
        <div className="relative">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="appearance-none pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] text-sm cursor-pointer bg-white"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No transactions found matching your criteria.
          </div>
        ) : (
          filteredTransactions.map((transaction) => {
            const isCredit = transaction.type === 'credit';
            return (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-all focus-within:ring-2 focus-within:ring-[#0A2B6B] focus-within:ring-offset-2 cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`Transaction: ${transaction.merchant}, ${transaction.type}, $${transaction.amount}`}
              >
                {/* Left: Icon and Details */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isCredit ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    {isCredit ? (
                      <ArrowUpRight className="text-green-600" size={20} />
                    ) : (
                      <ArrowDownRight className="text-red-600" size={20} />
                    )}
                  </div>

                  {/* Merchant and Category */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900 truncate">{transaction.merchant}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getCategoryColor(transaction.category)}`}>
                        {transaction.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(transaction.date)}
                      </span>
                      <span>{formatTime(transaction.date)}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Amount and Balance */}
                <div className="flex items-center gap-6 ml-4 flex-shrink-0">
                  <div className="text-right">
                    <div className={`text-lg font-bold ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
                      {isCredit ? '+' : '-'}${Math.abs(transaction.amount).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      Balance: ${transaction.runningBalance.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
