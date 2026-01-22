import React from 'react';
import ReactDOM from 'react-dom/client';
import Clarity from '@microsoft/clarity';
import App from './App';

// Replace with your actual Clarity project ID
const clarityProjectId = 'yourProjectId';
Clarity.init(clarityProjectId);
// Optionally identify users/sessions/pages (only custom-id required)
Clarity.identify('custom-id', 'custom-session-id', 'custom-page-id', 'friendly-name');
// Optionally tag the session with custom metadata
Clarity.setTag('key', 'value');
// Optionally log a custom event
Clarity.event('custom-event');
// Consent APIs: adjust based on your consent flow
Clarity.consentV2(); // defaults: { ad_Storage: 'granted', analytics_Storage: 'granted' }
Clarity.consentV2({ ad_Storage: 'denied', analytics_Storage: 'granted' });
// Legacy v1 consent
Clarity.consent(); // default true
Clarity.consent(false);
// Optionally request an upgrade with a reason
Clarity.upgrade('reason');

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
