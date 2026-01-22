import React from 'react';

interface YellovateLogoProps {
  className?: string;
  height?: number;
}

/**
 * Yellovate Company Logo
 * SVG version of the Yellovate logo with gradient from cream to orange
 */
export const YellovateLogo: React.FC<YellovateLogoProps> = ({
  className = '',
  height = 32,
}) => {
  const width = height * 3.5; // Approximate aspect ratio

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 280 80"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Yellovate"
    >
      <defs>
        <linearGradient id="yellovateGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: '#F5F1E8', stopOpacity: 1 }} />
          <stop offset="11%" style={{ stopColor: '#F5E8D3', stopOpacity: 1 }} />
          <stop offset="22%" style={{ stopColor: '#FFF9C4', stopOpacity: 1 }} />
          <stop offset="33%" style={{ stopColor: '#FFE082', stopOpacity: 1 }} />
          <stop offset="44%" style={{ stopColor: '#FFCC80', stopOpacity: 1 }} />
          <stop offset="55%" style={{ stopColor: '#FFB74D', stopOpacity: 1 }} />
          <stop offset="66%" style={{ stopColor: '#FF9800', stopOpacity: 1 }} />
          <stop offset="77%" style={{ stopColor: '#FF6F00', stopOpacity: 1 }} />
          <stop offset="88%" style={{ stopColor: '#FF5722', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#E64A19', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      {/* Yellovate text with gradient - rounded sans-serif */}
      <text
        x="140"
        y="52"
        fontSize="54"
        fontFamily="'Inter', 'SF Pro Display', system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="700"
        textAnchor="middle"
        fill="url(#yellovateGradient)"
        letterSpacing="-0.5"
        style={{
          fontVariant: 'normal',
          fontStretch: 'normal',
          fontFeatureSettings: '"rlig" 1, "calt" 1',
        }}
      >
        Yellovate
      </text>
    </svg>
  );
};

