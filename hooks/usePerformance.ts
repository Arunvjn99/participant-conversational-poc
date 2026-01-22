/**
 * Mock Performance Hook
 * Returns mock values for dashboard metrics
 */

import { useState, useEffect } from 'react';

interface PerformanceData {
  projectedBalance: number;
  monthlyIncome: number;
  replacementRate: number;
  readinessScore: number;
  goalProgressPct: number;
}

export const usePerformance = (userId?: string) => {
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPerformance();
  }, [userId]);

  const loadPerformance = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));

      // Mock data - in production, this would come from API
      const mockData: PerformanceData = {
        projectedBalance: 1250000,
        monthlyIncome: 4200,
        replacementRate: 59,
        readinessScore: 72,
        goalProgressPct: 72,
      };

      setData(mockData);
    } catch (err) {
      setError('Failed to load performance data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    data,
    loading,
    error,
    refetch: loadPerformance,
  };
};

