/**
 * Example usage of the Header component
 * 
 * This file demonstrates how to integrate the Header component
 * into your application with all props and handlers.
 */

import React, { useState } from 'react';
import { Header, NavItem } from './Header';

export const HeaderExample: React.FC = () => {
  const [activeNav, setActiveNav] = useState<NavItem>('dashboard');

  // Example logo paths - replace with your actual logo URLs
  const platformLogo = '/logo-retireready.svg'; // RetireReady platform logo
  const clientLogo = '/logo-client.svg'; // Client company logo

  const handleNavChange = (nav: NavItem) => {
    setActiveNav(nav);
    // Add your navigation logic here
    console.log('Navigating to:', nav);
  };

  const handleProfileClick = () => {
    console.log('Profile clicked');
    // Navigate to profile page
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
  };

  const handleNotificationClick = () => {
    console.log('Notifications clicked');
    // Open notifications panel
  };

  const handleHelpClick = () => {
    console.log('Help clicked');
    // Open help center or support
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        platformLogo={platformLogo}
        clientLogo={clientLogo}
        clientName="ACME Corp Retirement Program"
        activeNav={activeNav}
        onNavChange={handleNavChange}
        userName="John Doe"
        userInitials="JD"
        onProfileClick={handleProfileClick}
        onSettingsClick={handleSettingsClick}
        onSwitchEmployerClick={handleSwitchEmployerClick}
        onLogoutClick={handleLogoutClick}
        onNotificationClick={handleNotificationClick}
        onHelpClick={handleHelpClick}
      />
      
      {/* Main content area - add padding-top to account for fixed header */}
      <main className="pt-[72px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {activeNav.charAt(0).toUpperCase() + activeNav.slice(1)} Page
          </h1>
          <p className="text-gray-600">
            This is the {activeNav} page content. The header is fixed at the top.
          </p>
        </div>
      </main>
    </div>
  );
};

/**
 * Minimal usage example:
 * 
 * <Header
 *   platformLogo="/logo-retireready.svg"
 *   clientLogo="/logo-client.svg"
 *   activeNav="dashboard"
 *   onNavChange={(nav) => console.log(nav)}
 * />
 */

