/**
 * Minimal example page demonstrating HeroReadinessPanel usage
 */

import React from 'react';
import { HeroReadinessPanel } from '../components/HeroReadinessPanel';
import { usePerformance } from '../hooks/usePerformance';

export const DashboardHeroExample: React.FC = () => {
  const { data, loading } = usePerformance();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A2B6B]"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">No data available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">
          Hero Readiness Panel Example
        </h1>

        {/* OnTrack Variant */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">On Track</h2>
          <HeroReadinessPanel
            projectedBalance={data.projectedBalance}
            monthlyIncome={data.monthlyIncome}
            replacementRate={data.replacementRate}
            readinessScore={data.readinessScore}
            goalProgressPct={data.goalProgressPct}
            variant="ontrack"
            onSimulateClick={() => console.log('Simulate clicked')}
            onDownloadClick={() => console.log('Download clicked')}
          />
        </div>

        {/* Needs Attention Variant */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Needs Attention</h2>
          <HeroReadinessPanel
            projectedBalance={800000}
            monthlyIncome={2800}
            replacementRate={45}
            readinessScore={55}
            goalProgressPct={55}
            variant="attention"
          />
        </div>

        {/* At Risk Variant */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">At Risk</h2>
          <HeroReadinessPanel
            projectedBalance={500000}
            monthlyIncome={1800}
            replacementRate={30}
            readinessScore={35}
            goalProgressPct={35}
            variant="atrisk"
          />
        </div>
      </div>
    </div>
  );
};

