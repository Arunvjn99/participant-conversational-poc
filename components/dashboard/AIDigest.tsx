import React from 'react';
import { Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';

interface AIDigestProps {
  month: string;
  highlights: string[];
}

export const AIDigest: React.FC<AIDigestProps> = ({ month, highlights }) => {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-[#0A2B6B]" size={20} />
        <h2 className="text-xl font-semibold text-gray-900">What Changed This Month?</h2>
      </div>
      <div className="text-sm text-[#6B7280] mb-4">{month}</div>
      <ul className="space-y-2" role="list">
        {highlights.map((highlight, index) => (
          <li key={index} className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#0A2B6B] mt-2 flex-shrink-0" />
            <span className="text-sm text-gray-700">{highlight}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

