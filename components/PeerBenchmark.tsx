import React, { useState, useEffect } from 'react';
import { Users, TrendingUp } from 'lucide-react';
import { getBenchmarks } from '../hooks/useApi';

interface PeerBenchmarkProps {
  userId: string;
}

export const PeerBenchmark: React.FC<PeerBenchmarkProps> = ({ userId }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBenchmarks();
  }, [userId]);

  const loadBenchmarks = async () => {
    setLoading(true);
    try {
      const response = await getBenchmarks(userId);
      setData(response.data);
    } catch (error) {
      console.error('Failed to load benchmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow duration-300">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
          <Users className="text-[#0A2B6B]" size={20} />
        </div>
        <h3 className="text-lg font-display font-semibold text-gray-900">Peer Benchmark</h3>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-sm text-gray-600 mb-2">You save more than</p>
          <p className="text-4xl font-display font-bold text-[#0A2B6B] mb-2">
            {data.percentile}%
          </p>
          <p className="text-sm text-gray-600">of your peers</p>
        </div>

        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] transition-all duration-1000 rounded-full"
            style={{ width: `${data.percentile}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500 mb-1.5 font-medium">Your Contribution</p>
            <p className="text-lg font-display font-semibold text-gray-900">
              {data.userContribution}%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1.5 font-medium">Median</p>
            <p className="text-lg font-display font-semibold text-gray-600">
              {data.medianContribution}%
            </p>
          </div>
        </div>

        <button
          onClick={() => console.log('View peer details')}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 font-medium"
        >
          <TrendingUp size={16} />
          See Peers
        </button>
      </div>
    </div>
  );
};
