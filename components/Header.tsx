import React, { useState, useRef, useEffect } from 'react';
import { Bell, HelpCircle, Menu, X, User, Settings, Building2, LogOut, ChevronDown } from 'lucide-react';
import { YellovateLogo } from './YellovateLogo';

export interface NavItem {
  key: string;
  label: string;
  path?: string;
}

interface HeaderProps {
  platformLogo: string;
  clientLogo: string;
  clientName?: string;
  showNav?: boolean;
  navItems?: NavItem[];
  activeKey?: string;
  onNavChange?: (key: string) => void;
  className?: string;
  userName?: string;
  userInitials?: string;
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
  onSwitchEmployerClick?: () => void;
  onLogoutClick?: () => void;
  onNotificationClick?: () => void;
  onHelpClick?: () => void;
  logoGap?: number; // Gap between logos in pixels (8-16px)
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'assistant', label: 'Assistant' },
  { key: 'enrollment', label: 'Enrollment' },
  { key: 'profile', label: 'Profile' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'account-statements', label: 'Account Statements' },
  { key: 'investment-portfolio', label: 'Investment Portfolio' },
];

export const Header: React.FC<HeaderProps> = ({
  platformLogo,
  clientLogo,
  clientName,
  showNav = true,
  navItems = DEFAULT_NAV_ITEMS,
  activeKey,
  onNavChange,
  className = '',
  userName = 'User',
  userInitials = 'U',
  onProfileClick,
  onSettingsClick,
  onSwitchEmployerClick,
  onLogoutClick,
  onNotificationClick,
  onHelpClick,
  logoGap = 12,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleNavClick = (key: string) => {
    onNavChange?.(key);
    setIsMobileMenuOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[72px] bg-white border-b border-[#E5E7EB] shadow-[0_2px_8px_rgba(0,0,0,0.04)] ${className}`}
      >
        <div className="h-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-full flex items-center justify-between">
            {/* LEFT ZONE - Branding Group (Platform + Client Logos) */}
            <div className="flex items-center flex-shrink-0">
              <div className="flex items-center gap-3" style={{ gap: `${logoGap}px` }}>
                {/* Platform Logo */}
                {platformLogo && platformLogo.trim() ? (
                  <img
                    src={platformLogo}
                    alt="Platform Logo"
                    className="h-8 w-auto object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="h-8 w-8 bg-gradient-to-br from-[#0A2B6B] to-blue-400 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    P
                  </div>
                )}

                {/* Client Logo - Yellovate */}
                {clientLogo && clientLogo.trim() ? (
                  <div className="flex flex-col items-start">
                    <img
                      src={clientLogo}
                      alt={clientName || 'Client Logo'}
                      className="h-8 w-auto max-w-[160px] object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                    {clientName && (
                      <span className="text-[11px] text-gray-500 font-normal mt-0.5 leading-tight">
                        {clientName}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-start">
                    <YellovateLogo height={32} className="h-8 w-auto max-w-[160px]" />
                    {clientName && (
                      <span className="text-[11px] text-gray-500 font-normal mt-0.5 leading-tight">
                        {clientName}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CENTER ZONE - Navigation (Desktop) */}
            {showNav && (
              <nav className="hidden lg:flex items-center justify-center flex-1 px-8">
                <ul className="flex items-center gap-1">
                  {navItems.map((item) => {
                    const isActive = activeKey === item.key;
                    return (
                      <li key={item.key}>
                        <button
                          onClick={() => handleNavClick(item.key)}
                          onKeyDown={(e) => handleKeyDown(e, () => handleNavClick(item.key))}
                          className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded-md ${
                            isActive
                              ? 'text-[#0A2B6B] font-semibold'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                          aria-current={isActive ? 'page' : undefined}
                          aria-label={`Navigate to ${item.label}`}
                        >
                          {item.label}
                          {isActive && (
                            <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-[#0A2B6B] rounded-full transition-all duration-200" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}

            {/* RIGHT ZONE - Utilities */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Notification Bell */}
              <button
                onClick={onNotificationClick}
                onKeyDown={(e) => handleKeyDown(e, () => onNotificationClick?.())}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 relative"
                aria-label="Notifications"
              >
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              </button>

              {/* Help Icon */}
              <button
                onClick={onHelpClick}
                onKeyDown={(e) => handleKeyDown(e, () => onHelpClick?.())}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 hidden sm:block"
                aria-label="Help"
              >
                <HelpCircle size={20} />
              </button>

              {/* User Avatar with Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  onKeyDown={(e) => handleKeyDown(e, () => setIsUserMenuOpen(!isUserMenuOpen))}
                  className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                  aria-label="User menu"
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0A2B6B] to-blue-400 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                    {userInitials}
                  </div>
                  <ChevronDown
                    size={16}
                    className={`text-gray-600 transition-transform hidden sm:block ${
                      isUserMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* User Dropdown Menu */}
                {isUserMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
                    role="menu"
                    aria-orientation="vertical"
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{userName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Signed in</p>
                    </div>

                    <button
                      onClick={() => {
                        onProfileClick?.();
                        setIsUserMenuOpen(false);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, () => {
                        onProfileClick?.();
                        setIsUserMenuOpen(false);
                      })}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                      role="menuitem"
                    >
                      <User size={16} className="text-gray-400" />
                      Profile
                    </button>

                    <button
                      onClick={() => {
                        onSettingsClick?.();
                        setIsUserMenuOpen(false);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, () => {
                        onSettingsClick?.();
                        setIsUserMenuOpen(false);
                      })}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                      role="menuitem"
                    >
                      <Settings size={16} className="text-gray-400" />
                      Settings
                    </button>

                    <button
                      onClick={() => {
                        onSwitchEmployerClick?.();
                        setIsUserMenuOpen(false);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, () => {
                        onSwitchEmployerClick?.();
                        setIsUserMenuOpen(false);
                      })}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                      role="menuitem"
                    >
                      <Building2 size={16} className="text-gray-400" />
                      Switch Employer
                    </button>

                    <div className="border-t border-gray-100 my-1" />

                    <button
                      onClick={() => {
                        onLogoutClick?.();
                        setIsUserMenuOpen(false);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, () => {
                        onLogoutClick?.();
                        setIsUserMenuOpen(false);
                      })}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors focus:outline-none focus:bg-red-50"
                      role="menuitem"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Menu Toggle (only shown when showNav is true) */}
              {showNav && (
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  onKeyDown={(e) => handleKeyDown(e, () => setIsMobileMenuOpen(!isMobileMenuOpen))}
                  className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                  aria-label="Toggle navigation menu"
                  aria-expanded={isMobileMenuOpen}
                  aria-controls="mobile-nav-menu"
                >
                  {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer/Bottom Sheet */}
      {showNav && isMobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="lg:hidden fixed inset-0 top-[72px] z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        >
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            id="mobile-nav-menu"
            role="menu"
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                onKeyDown={(e) => handleKeyDown(e, () => setIsMobileMenuOpen(false))}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="px-6 py-4">
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const isActive = activeKey === item.key;
                  return (
                    <li key={item.key}>
                      <button
                        onClick={() => handleNavClick(item.key)}
                        onKeyDown={(e) => handleKeyDown(e, () => handleNavClick(item.key))}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 ${
                          isActive
                            ? 'text-[#0A2B6B] bg-blue-50 font-semibold'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                        role="menuitem"
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.label}
                        {isActive && (
                          <span className="ml-auto w-2 h-2 bg-[#0A2B6B] rounded-full transition-all duration-200" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {/* Help in mobile menu */}
              <button
                onClick={() => {
                  onHelpClick?.();
                  setIsMobileMenuOpen(false);
                }}
                onKeyDown={(e) => handleKeyDown(e, () => {
                  onHelpClick?.();
                  setIsMobileMenuOpen(false);
                })}
                className="w-full flex items-center gap-3 px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 mt-2"
                role="menuitem"
              >
                <HelpCircle size={20} className="text-gray-400" />
                Help
              </button>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};
