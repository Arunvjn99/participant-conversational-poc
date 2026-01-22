import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
  ariaLabel,
}) => {
  const variantClasses = {
    primary: 'bg-[#0A2B6B] text-white hover:bg-[#0A4FD9] disabled:bg-gray-300 disabled:cursor-not-allowed',
    secondary: 'bg-[#00B37E] text-white hover:bg-[#00A06E] disabled:bg-gray-300 disabled:cursor-not-allowed',
    outline: 'border-2 border-[#0A2B6B] text-[#0A2B6B] hover:bg-[#0A2B6B]/10 disabled:border-gray-300 disabled:text-gray-300',
    ghost: 'text-[#0A2B6B] hover:bg-[#0A2B6B]/10 disabled:text-gray-300',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
};

