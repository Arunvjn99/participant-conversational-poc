import React from 'react';
import { TrendingUp } from 'lucide-react';
import { Badge } from './UIComponents';
import { heroImageUrls } from '../utils/mock';

interface HeroBannerProps {
  userName?: string;
  onEnrollClick?: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  userName = 'Satish',
  onEnrollClick,
}) => {
  // Rotate through hero images
  const heroImage = heroImageUrls.youngCouple;

  return (
    <div className="relative bg-white rounded-3xl p-8 md:p-12 shadow-premium overflow-hidden border border-blue-50">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50 to-transparent"></div>
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-xl space-y-6">
          <Badge color="teal">Enrollment Open</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 leading-tight">
            Hello, {userName}. <br/>
            <span className="text-primary">Let's build your future.</span>
          </h1>
          <p className="text-lg text-gray-600">
            Your employer matches 100% of the first 6%. Start your journey to financial freedom today with a personalized plan.
          </p>
          {onEnrollClick && (
            <div className="flex gap-4 pt-2">
              <button
                onClick={onEnrollClick}
                className="px-6 py-3 bg-[#0A2B6B] text-white font-display font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Enroll Now
              </button>
            </div>
          )}
        </div>
        {/* Hero Image */}
        <div className="w-full md:w-1/3 aspect-square relative animate-float hidden md:block">
          <img
            src={heroImage}
            alt="Young couple planning for retirement"
            className="rounded-2xl shadow-2xl object-cover mask-image-gradient"
            role="img"
          />
          <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3 animate-bounce delay-700">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <TrendingUp size={24} />
            </div>
            <div>
              <div className="text-xs text-gray-500">Projected Growth</div>
              <div className="font-bold text-gray-800">+12% YoY</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

