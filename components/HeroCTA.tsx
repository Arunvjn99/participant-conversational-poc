import React from 'react';
import { Play, Download } from 'lucide-react';

interface HeroCTAProps {
  onSimulateClick: () => void;
  onDownloadClick?: () => void;
  simulateLabel?: string;
  downloadLabel?: string;
  className?: string;
}

export const HeroCTA: React.FC<HeroCTAProps> = ({
  onSimulateClick,
  onDownloadClick,
  simulateLabel = 'Simulate',
  downloadLabel = 'Download Summary',
  className = '',
}) => {
  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      {/* Primary CTA */}
      <button
        onClick={onSimulateClick}
        className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0A2B6B] text-white font-display font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm cta-glow focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
        aria-label="Open goal simulator"
      >
        <Play size={18} />
        {simulateLabel}
      </button>

      {/* Secondary CTA */}
      {onDownloadClick && (
        <button
          onClick={onDownloadClick}
          className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 font-display font-semibold rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
          aria-label="Download retirement summary"
        >
          <Download size={18} />
          {downloadLabel}
        </button>
      )}
    </div>
  );
};

