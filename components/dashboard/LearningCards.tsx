import React from 'react';
import { BookOpen, Clock, Play, Bookmark } from 'lucide-react';

interface LearningResource {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  type: 'article' | 'video';
  summary?: string;
}

interface LearningCardsProps {
  resources: LearningResource[];
  onSave: (id: string) => void;
  onComplete: (id: string) => void;
}

export const LearningCards: React.FC<LearningCardsProps> = ({
  resources,
  onSave,
  onComplete,
}) => {
  return (
    <div className="w-full bg-white/90 rounded-[12px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Learning Resources</h2>
        <button
          onClick={() => console.log('View all learning resources')}
          className="text-sm font-semibold text-[#0A2B6B] hover:text-blue-700 hover:underline transition-colors"
        >
          See all
        </button>
      </div>

      {/* Resources List */}
      <div className="space-y-4">
        {resources.map((resource) => (
          <div
            key={resource.id}
            className="group border border-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-all"
          >
            {/* Thumbnail */}
            <div className="relative aspect-video bg-gradient-to-br from-blue-50 to-purple-50 overflow-hidden">
              <img
                src={resource.thumbnail}
                alt={resource.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  // Fallback to gradient if image fails to load
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
                {resource.type === 'video' ? (
                  <Play className="text-blue-500" size={32} fill="currentColor" />
                ) : (
                  <BookOpen className="text-purple-500" size={32} />
                )}
              </div>
              {/* Type Badge */}
              <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 backdrop-blur-sm rounded text-xs font-semibold text-gray-700 capitalize">
                {resource.type}
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{resource.title}</h3>
              
              {/* Duration */}
              <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                <Clock size={12} />
                <span>{resource.duration}</span>
              </div>

              {/* Summary */}
              {resource.summary && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{resource.summary}</p>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSave(resource.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                >
                  <Bookmark size={14} />
                  Save
                </button>
                <button
                  onClick={() => onComplete(resource.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#0A2B6B] text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                >
                  <Play size={14} />
                  Start
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
