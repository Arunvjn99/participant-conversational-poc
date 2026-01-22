import React from 'react';

/**
 * Hero Illustration Component
 * Inline React SVG component for hero readiness panel
 * 
 * Optimized SVG string (for designers):
 * <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
 *   <defs>
 *     <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
 *       <stop offset="0%" style="stop-color:#E9F3FF;stop-opacity:0.3" />
 *       <stop offset="100%" style="stop-color:#F0FFFA;stop-opacity:0.2" />
 *     </linearGradient>
 *   </defs>
 *   <path d="M20 160 Q50 120, 80 140 T140 120 T180 100" stroke="#0A2B6B" stroke-width="2" fill="none" opacity="0.2" />
 *   <path d="M30 150 Q60 110, 90 130 T150 110 T190 90" stroke="#00B37E" stroke-width="2" fill="none" opacity="0.15" />
 *   <circle cx="100" cy="100" r="30" fill="url(#grad1)" opacity="0.4" />
 *   <path d="M70 100 L100 70 L130 100 L100 130 Z" fill="#0A2B6B" opacity="0.1" />
 * </svg>
 */

interface HeroIllustrationProps {
  className?: string;
  opacity?: number;
}

export const HeroIllustration: React.FC<HeroIllustrationProps> = ({
  className = '',
  opacity = 0.15,
}) => {
  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heroGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#E9F3FF', stopOpacity: 0.3 }} />
          <stop offset="100%" style={{ stopColor: '#F0FFFA', stopOpacity: 0.2 }} />
        </linearGradient>
        <linearGradient id="heroGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#0A2B6B', stopOpacity: opacity }} />
          <stop offset="100%" style={{ stopColor: '#00B37E', stopOpacity: opacity * 0.7 }} />
        </linearGradient>
      </defs>
      
      {/* Curved chart lines */}
      <path
        d="M20 160 Q50 120, 80 140 T140 120 T180 100"
        stroke="#0A2B6B"
        strokeWidth="2"
        fill="none"
        opacity={opacity}
      />
      <path
        d="M30 150 Q60 110, 90 130 T150 110 T190 90"
        stroke="#00B37E"
        strokeWidth="2"
        fill="none"
        opacity={opacity * 0.8}
      />
      
      {/* Central circle (coin/balance representation) */}
      <circle
        cx="100"
        cy="100"
        r="30"
        fill="url(#heroGrad1)"
        opacity={opacity * 2}
      />
      
      {/* Diamond shape (growth/trend) */}
      <path
        d="M70 100 L100 70 L130 100 L100 130 Z"
        fill="url(#heroGrad2)"
        opacity={opacity * 1.5}
      />
      
      {/* Small accent circles */}
      <circle cx="50" cy="80" r="8" fill="#0A2B6B" opacity={opacity * 0.5} />
      <circle cx="150" cy="120" r="6" fill="#00B37E" opacity={opacity * 0.5} />
    </svg>
  );
};

/**
 * Optimized SVG String (for designers to copy):
 * 
 * <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
 *   <defs>
 *     <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
 *       <stop offset="0%" style="stop-color:#E9F3FF;stop-opacity:0.3" />
 *       <stop offset="100%" style="stop-color:#F0FFFA;stop-opacity:0.2" />
 *     </linearGradient>
 *     <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
 *       <stop offset="0%" style="stop-color:#0A2B6B;stop-opacity:0.15" />
 *       <stop offset="100%" style="stop-color:#00B37E;stop-opacity:0.1" />
 *     </linearGradient>
 *   </defs>
 *   <path d="M20 160 Q50 120, 80 140 T140 120 T180 100" stroke="#0A2B6B" stroke-width="2" fill="none" opacity="0.15" />
 *   <path d="M30 150 Q60 110, 90 130 T150 110 T190 90" stroke="#00B37E" stroke-width="2" fill="none" opacity="0.12" />
 *   <circle cx="100" cy="100" r="30" fill="url(#grad1)" opacity="0.3" />
 *   <path d="M70 100 L100 70 L130 100 L100 130 Z" fill="url(#grad2)" opacity="0.22" />
 *   <circle cx="50" cy="80" r="8" fill="#0A2B6B" opacity="0.075" />
 *   <circle cx="150" cy="120" r="6" fill="#00B37E" opacity="0.075" />
 * </svg>
 */

