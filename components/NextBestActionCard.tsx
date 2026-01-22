import React from 'react';
import { Zap, ArrowRight, TrendingUp, Building2 } from 'lucide-react';

interface Nudge {
  id: string;
  title: string;
  description: string;
  urgency: 'high' | 'medium' | 'low';
  impact: string;
  action: () => void;
  icon: React.ReactNode;
}

interface NextBestActionCardProps {
  nudges: Nudge[];
}

export const NextBestActionCard: React.FC<NextBestActionCardProps> = ({ nudges }) => {
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-red-50/80 border-red-200/50';
      case 'medium':
        return 'bg-yellow-50/80 border-yellow-200/50';
      default:
        return 'bg-blue-50/80 border-blue-200/50';
    }
  };

  return (
    <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow duration-300">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
          <Zap className="text-[#0A2B6B]" size={20} />
        </div>
        <h3 className="text-lg font-display font-semibold text-gray-900">Next Best Actions</h3>
      </div>

      <div className="space-y-4">
        {nudges.map((nudge) => (
          <div
            key={nudge.id}
            className={`border rounded-xl p-5 ${getUrgencyColor(nudge.urgency)} transition-all hover:shadow-md hover:-translate-y-0.5`}
          >
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-white rounded-lg shadow-sm flex-shrink-0">
                {nudge.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="font-display font-semibold text-gray-900">{nudge.title}</h4>
                  {nudge.urgency === 'high' && (
                    <span className="text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                      Urgent
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-3 leading-relaxed">{nudge.description}</p>
                <p className="text-xs font-medium text-gray-700 mb-4">
                  Impact: {nudge.impact}
                </p>
                <button
                  onClick={nudge.action}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2B6B] text-white text-sm font-display font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 shadow-sm"
                >
                  Take Action
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
