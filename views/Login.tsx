/**
 * SUMMARY OF CHANGES:
 * 1. Removed "Not a member? Contact HR" link
 * 2. Changed "Bank Grade" and "Smart Allocation" to plain text feature labels with icons
 * 3. Removed Google & Microsoft SSO buttons and "Or continue with" separator
 * 4. Changed "Work Email" field label to "Username"
 * 5. Added 2FA verification step after Sign In click (frontend state-based)
 */

import React, { useState, useEffect } from 'react';
import { ArrowRight, Lock, Mail, TrendingUp, ShieldCheck, PieChart, ShieldCheck as ShieldCheckIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Card } from '../components/UIComponents';

interface LoginProps {
  onLogin: () => void;
  onForgotPassword: () => void;
}

// Illustration Components
const DashboardIllustration: React.FC<{ isActive: boolean }> = ({ isActive }) => (
  <div className="relative w-full max-w-md h-[400px] flex items-center justify-center">
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Background gradient */}
      <defs>
        <linearGradient id="dashboardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </linearGradient>
      </defs>
      
      {/* Card background */}
      <rect x="20" y="20" width="360" height="260" rx="16" fill="white" fillOpacity="0.95" className={`transition-all duration-500 ${isActive ? 'drop-shadow-xl' : 'drop-shadow-md'}`} />
      
      {/* Chart area */}
      <rect x="40" y="40" width="320" height="180" rx="8" fill="url(#dashboardGrad)" />
      
      {/* Chart line - animated */}
      <polyline
        points="60,200 100,180 140,160 180,140 220,120 260,100 300,90 340,85"
        fill="none"
        stroke="#3B82F6"
        strokeWidth="3"
        strokeLinecap="round"
        className={`transition-all duration-700 ${isActive ? 'opacity-100' : 'opacity-50'}`}
        style={{
          strokeDasharray: isActive ? '1000' : '0',
          strokeDashoffset: isActive ? '0' : '1000',
          animation: isActive ? 'drawLine 1.5s ease-out forwards' : 'none',
        }}
      />
      
      {/* Chart fill area */}
      <polygon
        points="60,200 100,180 140,160 180,140 220,120 260,100 300,90 340,85 340,200 60,200"
        fill="url(#chartGrad)"
        className={`transition-opacity duration-700 ${isActive ? 'opacity-100' : 'opacity-0'}`}
      />
      
      {/* Data points - pulse animation */}
      {[
        { x: 100, y: 180 },
        { x: 180, y: 140 },
        { x: 260, y: 100 },
        { x: 340, y: 85 },
      ].map((point, i) => (
        <g key={i}>
          <circle
            cx={point.x}
            cy={point.y}
            r="6"
            fill="#3B82F6"
            className={`transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
            style={{
              animationDelay: `${i * 0.2}s`,
              animation: isActive ? 'pulse 2s ease-in-out infinite' : 'none',
            }}
          />
          <circle
            cx={point.x}
            cy={point.y}
            r="12"
            fill="#3B82F6"
            fillOpacity="0.2"
            className={`transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
            style={{
              animationDelay: `${i * 0.2}s`,
              animation: isActive ? 'pulse 2s ease-in-out infinite' : 'none',
            }}
          />
        </g>
      ))}
      
      {/* Progress bar */}
      <rect x="40" y="240" width="320" height="8" rx="4" fill="#E5E7EB" />
      <rect
        x="40"
        y="240"
        width="240"
        height="8"
        rx="4"
        fill="#10B981"
        className={`transition-all duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}
        style={{
          animation: isActive ? 'progressBar 1.5s ease-out forwards' : 'none',
        }}
      />
      
      {/* Stats badges */}
      <g className={`transition-all duration-500 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <rect x="60" y="260" width="80" height="20" rx="4" fill="#EFF6FF" />
        <text x="100" y="273" textAnchor="middle" fill="#3B82F6" fontSize="11" fontWeight="600" fontFamily="system-ui, -apple-system, sans-serif">$125K</text>
        
        <rect x="160" y="260" width="80" height="20" rx="4" fill="#ECFDF5" />
        <text x="200" y="273" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="600" fontFamily="system-ui, -apple-system, sans-serif">+12%</text>
        
        <rect x="260" y="260" width="80" height="20" rx="4" fill="#FEF3C7" />
        <text x="300" y="273" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="600" fontFamily="system-ui, -apple-system, sans-serif">On Track</text>
      </g>
    </svg>
  </div>
);

const PortfolioIllustration: React.FC<{ isActive: boolean }> = ({ isActive }) => (
  <div className="relative w-full max-w-md h-[400px] flex items-center justify-center">
    <svg viewBox="0 0 400 300" className="w-full h-full">
      <defs>
        <linearGradient id="pieGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="pieGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="pieGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      
      {/* Card background */}
      <rect x="20" y="20" width="360" height="260" rx="16" fill="white" fillOpacity="0.95" className={`transition-all duration-500 ${isActive ? 'drop-shadow-xl' : 'drop-shadow-md'}`} />
      
      {/* Pie chart center */}
      <circle cx="200" cy="150" r="80" fill="#F3F4F6" />
      
      {/* Pie segments - animated */}
      <g className={`transition-all duration-700 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}>
        {/* Segment 1 - 45% */}
        <path
          d="M 200 70 A 80 80 0 0 1 280 150 L 200 150 Z"
          fill="url(#pieGrad1)"
          style={{
            animation: isActive ? 'fadeInScale 0.8s ease-out 0.2s both' : 'none',
          }}
        />
        {/* Segment 2 - 30% */}
        <path
          d="M 280 150 A 80 80 0 0 1 200 230 L 200 150 Z"
          fill="url(#pieGrad2)"
          style={{
            animation: isActive ? 'fadeInScale 0.8s ease-out 0.4s both' : 'none',
          }}
        />
        {/* Segment 3 - 25% */}
        <path
          d="M 200 230 A 80 80 0 0 1 200 70 L 200 150 Z"
          fill="url(#pieGrad3)"
          style={{
            animation: isActive ? 'fadeInScale 0.8s ease-out 0.6s both' : 'none',
          }}
        />
      </g>
      
      {/* Center circle */}
      <circle cx="200" cy="150" r="50" fill="white" className={`transition-all duration-500 ${isActive ? 'scale-100' : 'scale-0'}`} />
      <text x="200" y="145" textAnchor="middle" fill="#1F2937" fontSize="20" fontWeight="700" fontFamily="system-ui, -apple-system, sans-serif">$125K</text>
      <text x="200" y="160" textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="system-ui, -apple-system, sans-serif">Total Value</text>
      
      {/* Legend */}
      <g className={`transition-all duration-500 ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`} style={{ animationDelay: '0.8s' }}>
        <rect x="40" y="240" width="12" height="12" rx="2" fill="url(#pieGrad1)" />
        <text x="58" y="250" fill="#6B7280" fontSize="11" fontFamily="system-ui, -apple-system, sans-serif">Stocks 45%</text>
        
        <rect x="140" y="240" width="12" height="12" rx="2" fill="url(#pieGrad2)" />
        <text x="158" y="250" fill="#6B7280" fontSize="11" fontFamily="system-ui, -apple-system, sans-serif">Bonds 30%</text>
        
        <rect x="240" y="240" width="12" height="12" rx="2" fill="url(#pieGrad3)" />
        <text x="258" y="250" fill="#6B7280" fontSize="11" fontFamily="system-ui, -apple-system, sans-serif">Cash 25%</text>
      </g>
      
      {/* Growth arrows */}
      <g className={`transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
        <path
          d="M 320 100 L 340 100 L 335 95 M 340 100 L 335 105"
          stroke="#10B981"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          style={{
            animation: isActive ? 'slideUp 1s ease-out 1s both' : 'none',
          }}
        />
        <text x="345" y="105" fill="#10B981" fontSize="11" fontWeight="600" fontFamily="system-ui, -apple-system, sans-serif">+8.5%</text>
      </g>
    </svg>
  </div>
);

const ProjectionsIllustration: React.FC<{ isActive: boolean }> = ({ isActive }) => (
  <div className="relative w-full max-w-md h-[400px] flex items-center justify-center">
    <svg viewBox="0 0 400 300" className="w-full h-full">
      <defs>
        <linearGradient id="timelineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      
      {/* Card background */}
      <rect x="20" y="20" width="360" height="260" rx="16" fill="white" fillOpacity="0.95" className={`transition-all duration-500 ${isActive ? 'drop-shadow-xl' : 'drop-shadow-md'}`} />
      
      {/* Timeline line */}
      <line
        x1="60"
        y1="200"
        x2="340"
        y2="200"
        stroke="#E5E7EB"
        strokeWidth="2"
        className={`transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-50'}`}
      />
      
      {/* Timeline milestones */}
      {[
        { x: 100, year: '2024', value: '$125K', y: 180 },
        { x: 180, year: '2030', value: '$250K', y: 150 },
        { x: 260, year: '2040', value: '$500K', y: 120 },
        { x: 340, year: '2050', value: '$1.2M', y: 90 },
      ].map((milestone, i) => (
        <g key={i} className={`transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-0'}`} style={{ animationDelay: `${i * 0.2}s` }}>
          {/* Vertical line */}
          <line
            x1={milestone.x}
            y1="200"
            x2={milestone.x}
            y2={milestone.y}
            stroke="url(#timelineGrad)"
            strokeWidth="2"
            className={`transition-all duration-700 ${isActive ? 'opacity-100' : 'opacity-0'}`}
            style={{
              strokeDasharray: isActive ? '100' : '0',
              strokeDashoffset: isActive ? '0' : '100',
              animation: isActive ? 'drawLine 0.8s ease-out forwards' : 'none',
            }}
          />
          
          {/* Circle marker */}
          <circle
            cx={milestone.x}
            cy={milestone.y}
            r="8"
            fill="url(#timelineGrad)"
            className={`transition-all duration-300 ${isActive ? 'scale-100' : 'scale-0'}`}
            style={{
              animation: isActive ? 'pulse 2s ease-in-out infinite' : 'none',
              animationDelay: `${i * 0.2 + 0.5}s`,
            }}
          />
          
          {/* Value label */}
          <rect
            x={milestone.x - 30}
            y={milestone.y - 35}
            width="60"
            height="24"
            rx="4"
            fill="url(#timelineGrad)"
            className={`transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
            style={{ animationDelay: `${i * 0.2 + 0.3}s` }}
          />
          <text
            x={milestone.x}
            y={milestone.y - 20}
            textAnchor="middle"
            fill="white"
            fontSize="11"
            fontWeight="600"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {milestone.value}
          </text>
          
          {/* Year label */}
          <text
            x={milestone.x}
            y="220"
            textAnchor="middle"
            fill="#6B7280"
            fontSize="11"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {milestone.year}
          </text>
        </g>
      ))}
      
      {/* Projection curve */}
      <path
        d="M 100 180 Q 140 165, 180 150 T 260 120 T 340 90"
        fill="none"
        stroke="url(#timelineGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        className={`transition-all duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}
        style={{
          strokeDasharray: isActive ? '300' : '0',
          strokeDashoffset: isActive ? '0' : '300',
          animation: isActive ? 'drawLine 1.5s ease-out 0.5s both' : 'none',
        }}
      />
      
      {/* Target indicator */}
      <g className={`transition-all duration-500 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ animationDelay: '1.2s' }}>
        <circle cx="340" cy="90" r="16" fill="#10B981" fillOpacity="0.2" />
        <circle cx="340" cy="90" r="10" fill="#10B981" />
        <text x="340" y="75" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="600" fontFamily="system-ui, -apple-system, sans-serif">Goal</text>
      </g>
    </svg>
  </div>
);

// Carousel slides data
const carouselSlides = [
  {
    id: 1,
    illustration: DashboardIllustration,
    title: 'Dashboard Overview',
    description: 'Track your retirement progress at a glance',
  },
  {
    id: 2,
    illustration: PortfolioIllustration,
    title: 'Investment Portfolio',
    description: 'Manage your investments with ease',
  },
  {
    id: 3,
    illustration: ProjectionsIllustration,
    title: 'Retirement Projections',
    description: 'See your future financial outlook',
  },
];

export const Login: React.FC<LoginProps> = ({ onLogin, onForgotPassword }) => {
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleSignIn = () => {
    // Instead of calling onLogin immediately, show 2FA screen
    setShowTwoFactor(true);
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    // Simulate API call delay
    setTimeout(() => {
      setIsVerifying(false);
      setShowTwoFactor(false);
      onLogin(); // Call actual login handler after verification
    }, 1500);
  };

  const handleResendCode = () => {
    // Simulate resend logic
    setVerificationCode(['', '', '', '', '', '']);
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const isCodeComplete = verificationCode.every(digit => digit !== '');

  // Auto-advance carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  };

  return (
    <div className="min-h-screen w-full flex bg-neutral">
      {/* Left: Carousel with Illustrations */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-900 to-primary relative overflow-hidden items-center justify-center p-12 text-white">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        {/* Abstract glowing blobs with enhanced animation */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-teal-500 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-500 rounded-full blur-[120px] opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-500 rounded-full blur-[100px] opacity-15 animate-pulse" style={{ animationDelay: '0.5s' }}></div>

        {/* Carousel Container */}
        <div className="z-10 w-full max-w-2xl relative">
          {/* Carousel Slides */}
          <div className="relative h-[600px] overflow-hidden rounded-lg">
            {carouselSlides.map((slide, index) => {
              const Illustration = slide.illustration;
              return (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                    index === currentSlide 
                      ? 'opacity-100 z-10 scale-100 translate-x-0' 
                      : index < currentSlide
                      ? 'opacity-0 z-0 scale-95 -translate-x-4'
                      : 'opacity-0 z-0 scale-95 translate-x-4'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center h-full space-y-6">
                    <div className="relative group">
                      {/* Glow effect on active slide */}
                      {index === currentSlide && (
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-teal-400/20 to-blue-400/20 rounded-2xl blur-xl animate-pulse"></div>
                      )}
                      <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 transition-all duration-500 hover:border-white/20 hover:bg-white/10">
                        <Illustration isActive={index === currentSlide} />
                      </div>
                    </div>
                    <div className="text-center space-y-2 transform transition-all duration-500">
                      <h3 className={`text-2xl font-display font-bold transition-all duration-500 ${
                        index === currentSlide ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                      }`}>
                        {slide.title}
                      </h3>
                      <p className={`text-blue-100 text-sm transition-all duration-500 ${
                        index === currentSlide ? 'translate-y-0 opacity-100 delay-100' : 'translate-y-2 opacity-0'
                      }`}>
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Carousel Navigation Arrows with enhanced micro-interactions */}
          <button
            onClick={goToPrevious}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)';
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} className="transition-transform duration-300 group-hover:-translate-x-1" />
          </button>
          <button
            onClick={goToNext}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translate(50%, -50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translate(50%, -50%) scale(1)';
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
            aria-label="Next slide"
          >
            <ChevronRight size={24} className="transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          {/* Carousel Dots Indicator with enhanced interactions */}
          <div className="flex justify-center gap-2 mt-6 z-20 relative">
            {carouselSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                onMouseEnter={(e) => {
                  if (index !== currentSlide) {
                    e.currentTarget.style.transform = 'scale(1.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? 'w-8 bg-white shadow-lg shadow-white/50'
                    : 'w-2 bg-white/40 hover:bg-white/60 hover:w-3'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Branding with subtle animation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl transition-all duration-300 hover:bg-white/20 hover:scale-110 hover:rotate-3">
              <TrendingUp size={32} className="text-teal-400 transition-transform duration-300" />
            </div>
            <h1 className="text-4xl font-display font-bold transition-all duration-300 hover:scale-105">RetireReady</h1>
          </div>
        </div>
      </div>

      {/* Right: Login Form or 2FA */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <div className="w-full max-w-md space-y-8">
          {!showTwoFactor ? (
            <>
              {/* Login Screen */}
              <div className="text-center lg:text-left">
                {/* FutureVest Logo */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg relative overflow-hidden">
                    {/* Gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 rounded-xl"></div>
                    {/* Four leaf-like shapes in circular pattern */}
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 28 28"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="relative z-10"
                    >
                      {/* Top leaf */}
                      <ellipse cx="14" cy="8" rx="3" ry="6" fill="white" fillOpacity="0.95" transform="rotate(0 14 8)" />
                      {/* Right leaf */}
                      <ellipse cx="20" cy="14" rx="3" ry="6" fill="white" fillOpacity="0.95" transform="rotate(90 20 14)" />
                      {/* Bottom leaf */}
                      <ellipse cx="14" cy="20" rx="3" ry="6" fill="white" fillOpacity="0.95" transform="rotate(180 14 20)" />
                      {/* Left leaf */}
                      <ellipse cx="8" cy="14" rx="3" ry="6" fill="white" fillOpacity="0.95" transform="rotate(270 8 14)" />
                    </svg>
                  </div>
                  <span className="text-2xl font-bold text-[#0A2B6B] dark:text-white font-sans">
                    Future<span className="lowercase">V</span>est
                  </span>
                </div>
                <h3 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">Welcome back</h3>
                <p className="text-gray-500 dark:text-gray-400">Sign in to manage your retirement portfolio.</p>
              </div>

              <Card className="space-y-6 !p-8 shadow-[0_8px_30px_rgba(0,0,0,0.05)] border-none">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                      <input 
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter your username" 
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        aria-label="Username"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                      <input 
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••" 
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all shadow-none"
                        style={{ color: 'rgba(215, 216, 219, 1)' }}
                        aria-label="Password"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary" />
                    <span className="text-gray-600">Remember me</span>
                  </label>
                  <button onClick={onForgotPassword} className="text-primary hover:underline font-medium">Forgot password?</button>
                </div>

                <Button onClick={handleSignIn} className="w-full justify-center group">
                  Sign In
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Button>
              </Card>
            </>
          ) : (
            <>
              {/* 2FA Verification Screen */}
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-3 mb-2">
                  <ShieldCheckIcon className="text-[#0A2B6B] dark:text-white" size={24} />
                  <h3 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Verification Code</h3>
                </div>
                <p className="text-gray-500 dark:text-gray-400">Enter the code sent to your registered email address.</p>
              </div>

              <Card className="space-y-6 !p-8 shadow-[0_8px_30px_rgba(0,0,0,0.05)] border-none animate-in fade-in duration-300">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-6">
                    We've sent a 6-digit verification code to your registered email address.
                  </p>

                  {/* 6-digit code input */}
                  <div className="flex justify-center gap-3 mb-6">
                    {verificationCode.map((digit, index) => (
                      <input
                        key={index}
                        id={`code-${index}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleCodeChange(index, e.target.value)}
                        onKeyDown={(e) => handleCodeKeyDown(index, e)}
                        className="w-12 h-14 text-center text-2xl font-semibold border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                        aria-label={`Verification code digit ${index + 1}`}
                      />
                    ))}
                  </div>

                  {/* Verify Button */}
                  <Button 
                    onClick={handleVerify}
                    disabled={!isCodeComplete || isVerifying}
                    className="w-full justify-center mb-4"
                  >
                    {isVerifying ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify & Continue
                        <ArrowRight size={18} className="ml-2" />
                      </>
                    )}
                  </Button>

                  {/* Resend Code */}
                  <button
                    onClick={handleResendCode}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:underline transition-colors"
                  >
                    Resend Code
                  </button>
                </div>

                {/* Back to Sign In */}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                  <button
                    onClick={() => {
                      setShowTwoFactor(false);
                      setVerificationCode(['', '', '', '', '', '']);
                    }}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:underline transition-colors"
                  >
                    ← Back to Sign In
                  </button>
                </div>
              </Card>
            </>
          )}
          
          <p className="text-center text-xs text-gray-400">
            Protected by reCAPTCHA and subject to the Privacy Policy and Terms of Service.
          </p>
        </div>
      </div>
    </div>
  );
};
