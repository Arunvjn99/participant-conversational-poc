import React from 'react';
import { Award, Calendar, Target } from 'lucide-react';
import { formatDate } from '../utils/format';

interface Milestone {
  id: string;
  type: 'vesting' | 'badge' | 'goal';
  title: string;
  date?: string;
  progress?: number;
  completed: boolean;
  icon: React.ReactNode;
}

interface MilestonesCardProps {
  milestones: Milestone[];
}

export const MilestonesCard: React.FC<MilestonesCardProps> = ({ milestones }) => {
  return (
    <div className="bg-white/92 backdrop-blur-sm rounded-xl p-6 border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-shadow duration-300">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-gradient-to-br from-[#0A2B6B]/10 to-[#00B37E]/10 rounded-lg">
          <Award className="text-[#0A2B6B]" size={20} />
        </div>
        <h3 className="text-lg font-display font-semibold text-gray-900">Milestones</h3>
      </div>

      <div className="space-y-4">
        {milestones.map((milestone) => (
          <div
            key={milestone.id}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
              milestone.completed
                ? 'bg-green-50/80 border-green-200/50'
                : 'bg-gray-50/80 border-gray-200/50'
            }`}
          >
            <div
              className={`p-3 rounded-lg flex-shrink-0 ${
                milestone.completed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {milestone.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-display font-semibold text-gray-900">{milestone.title}</h4>
                {milestone.completed && (
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded">
                    Completed
                  </span>
                )}
              </div>
              {milestone.date && (
                <p className="text-xs text-gray-600 flex items-center gap-1">
                  <Calendar size={12} />
                  {formatDate(milestone.date)}
                </p>
              )}
              {milestone.progress !== undefined && !milestone.completed && (
                <div className="mt-2">
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] transition-all duration-500 rounded-full"
                      style={{ width: `${milestone.progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{milestone.progress}% complete</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
