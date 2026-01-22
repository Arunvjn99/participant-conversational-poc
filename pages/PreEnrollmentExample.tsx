/**
 * Example: Pre-Enrollment Page with Header (showNav=false)
 * 
 * This demonstrates the Header component with:
 * - Navigation hidden (showNav=false)
 * - Only logos and utilities visible
 * - Center area remains blank
 */

import React from 'react';
import { Header } from '../components/Header';

export const PreEnrollmentExample: React.FC = () => {
  // Header action handlers
  const handleProfileClick = () => {
    console.log('Profile clicked');
  };

  const handleSettingsClick = () => {
    console.log('Settings clicked');
  };

  const handleSwitchEmployerClick = () => {
    console.log('Switch employer clicked');
  };

  const handleLogoutClick = () => {
    console.log('Logout clicked');
    // Handle logout - redirect to login
  };

  const handleNotificationClick = () => {
    console.log('Notifications clicked');
  };

  const handleHelpClick = () => {
    console.log('Help clicked');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with navigation hidden */}
      <Header
        platformLogo="/logo-retireready.svg" // Replace with your platform logo URL
        clientLogo="/logo-client.svg" // Replace with your client logo URL
        clientName="ACME Corp Retirement Program" // Optional client subtitle
        showNav={false} // Navigation is hidden - center area is blank
        userName="John Doe"
        userInitials="JD"
        onProfileClick={handleProfileClick}
        onSettingsClick={handleSettingsClick}
        onSwitchEmployerClick={handleSwitchEmployerClick}
        onLogoutClick={handleLogoutClick}
        onNotificationClick={handleNotificationClick}
        onHelpClick={handleHelpClick}
        logoGap={12} // Gap between platform and client logos
      />

      {/* Main content - add padding-top to account for fixed header (72px) */}
      <main className="pt-[72px]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Pre-Enrollment Dashboard
            </h1>
            <p className="text-gray-600 mb-6">
              This is the pre-enrollment page. Notice that the header navigation is hidden.
              Only the platform and client logos are visible on the left, with utilities (notifications, help, user menu) on the right.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
              <h2 className="text-lg font-semibold text-blue-900 mb-2">Key Features</h2>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>✓ Navigation is completely hidden when <code className="bg-blue-100 px-1 rounded">showNav=false</code></li>
                <li>✓ Center area remains blank (no navigation rendered)</li>
                <li>✓ Logos remain visible on the left with same spacing</li>
                <li>✓ Utilities (notifications, help, user menu) remain visible on the right</li>
                <li>✓ Mobile hamburger menu is also hidden when showNav is false</li>
              </ul>
            </div>

            <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">When to Use showNav=false</h3>
              <p className="text-sm text-gray-700">
                Use <code className="bg-gray-100 px-1 rounded">showNav=false</code> for pages where navigation doesn't make sense,
                such as:
              </p>
              <ul className="mt-3 space-y-1 text-sm text-gray-700 list-disc list-inside">
                <li>Pre-enrollment landing pages</li>
                <li>Onboarding flows</li>
                <li>Login/authentication pages (though header might not be needed at all)</li>
                <li>Standalone pages that don't require navigation</li>
              </ul>
            </div>

            {/* Example CTA */}
            <div className="mt-8">
              <button
                onClick={() => {
                  console.log('Start enrollment');
                  // Navigate to enrollment flow
                }}
                className="px-6 py-3 bg-[#0A2B6B] text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
              >
                Start Enrollment
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

/**
 * Usage Notes:
 * 
 * 1. When showNav=false:
 *    - Navigation items are not rendered
 *    - Center area is left blank (flex-1 on center nav is not applied)
 *    - Mobile hamburger menu is also hidden
 *    - All other header features (logos, utilities) remain functional
 * 
 * 2. Logo paths:
 *    - Use absolute paths from public folder: "/logo-retireready.svg"
 *    - Or use full URLs: "https://example.com/logo.svg"
 *    - If logo fails to load, fallback icons/text will be shown
 * 
 * 3. Client name subtitle:
 *    - Appears below client logo in 11px grey text
 *    - Only visible if clientName prop is provided
 *    - Hidden on very small screens if needed
 */

