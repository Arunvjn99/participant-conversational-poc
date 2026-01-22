/**
 * Example: Dashboard Page with Header (showNav=true)
 * 
 * This demonstrates the Header component with:
 * - Navigation visible and centered
 * - Full navigation items
 * - Active key tracking
 * - Platform and client logos
 */

import React, { useState } from 'react';
import { Header, NavItem } from '../components/Header';

export const DashboardExample: React.FC = () => {
  const [activeKey, setActiveKey] = useState<string>('dashboard');

  // Define navigation items
  const navItems: NavItem[] = [
    { key: 'plan', label: 'Plan' },
    { key: 'contribution', label: 'Contribution' },
    { key: 'investments', label: 'Investments' },
    { key: 'review', label: 'Review' },
    { key: 'dashboard', label: 'Dashboard' },
  ];

  // Handle navigation changes
  const handleNavChange = (key: string) => {
    setActiveKey(key);
    console.log('Navigating to:', key);
    
    // Here you would typically:
    // - Update your routing state
    // - Navigate to the corresponding page/route
    // - Update URL if using React Router
    // Example with React Router:
    // navigate(`/${key}`);
  };

  // Header action handlers
  const handleProfileClick = () => {
    console.log('Profile clicked');
    // Navigate to profile page or open profile modal
  };

  const handleSettingsClick = () => {
    console.log('Settings clicked');
    // Navigate to settings page
  };

  const handleSwitchEmployerClick = () => {
    console.log('Switch employer clicked');
    // Handle employer switching logic
  };

  const handleLogoutClick = () => {
    console.log('Logout clicked');
    // Handle logout logic
    // Example: clear auth state, redirect to login
  };

  const handleNotificationClick = () => {
    console.log('Notifications clicked');
    // Open notifications panel or navigate to notifications page
  };

  const handleHelpClick = () => {
    console.log('Help clicked');
    // Open help center, support chat, or documentation
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with navigation visible */}
      <Header
        platformLogo="/logo-retireready.svg" // Replace with your platform logo URL
        clientLogo="/logo-client.svg" // Replace with your client logo URL
        clientName="ACME Corp Retirement Program" // Optional client subtitle
        showNav={true} // Navigation is visible
        navItems={navItems}
        activeKey={activeKey}
        onNavChange={handleNavChange}
        userName="John Doe"
        userInitials="JD"
        onProfileClick={handleProfileClick}
        onSettingsClick={handleSettingsClick}
        onSwitchEmployerClick={handleSwitchEmployerClick}
        onLogoutClick={handleLogoutClick}
        onNotificationClick={handleNotificationClick}
        onHelpClick={handleHelpClick}
        logoGap={12} // Gap between platform and client logos (8-16px)
      />

      {/* Main content - add padding-top to account for fixed header (72px) */}
      <main className="pt-[72px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {activeKey.charAt(0).toUpperCase() + activeKey.slice(1)} Page
          </h1>
          <p className="text-gray-600 mb-6">
            This is the {activeKey} page content. The header navigation is visible and centered.
          </p>

          {/* Example: Simulate page content based on active key */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Current Section</h2>
            <p className="text-gray-600">
              Active navigation key: <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">{activeKey}</code>
            </p>
            <p className="text-gray-600 mt-4">
              Click on different navigation items in the header to see the active state change.
            </p>
          </div>

          {/* Navigation instructions */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Integration Notes</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>
                <strong>activeKey:</strong> Set this to the current page/section key to highlight the active nav item.
              </li>
              <li>
                <strong>onNavChange:</strong> This callback receives the clicked nav item key. Use it to update your routing state or navigate.
              </li>
              <li>
                <strong>showNav:</strong> Set to <code className="bg-blue-100 px-1 rounded">true</code> to show navigation (default).
              </li>
              <li>
                <strong>navItems:</strong> Array of navigation items. Each item needs a <code className="bg-blue-100 px-1 rounded">key</code> and <code className="bg-blue-100 px-1 rounded">label</code>.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

/**
 * Usage with React Router (if using routing):
 * 
 * import { useNavigate, useLocation } from 'react-router-dom';
 * 
 * const navigate = useNavigate();
 * const location = useLocation();
 * 
 * const handleNavChange = (key: string) => {
 *   navigate(`/${key}`);
 * };
 * 
 * const activeKey = location.pathname.slice(1) || 'dashboard';
 */

