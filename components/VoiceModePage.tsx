/**
 * Voice Mode Page
 * Full-page zero-UI voice-first interface
 * Integrates with agentic AI backend
 */

import React from 'react';
import { VoiceMode } from './VoiceMode';

export const VoiceModePage: React.FC = () => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Voice Mode</h1>
          <p className="text-gray-600">Ask anything about your retirement plan</p>
        </div>
        
        <VoiceMode
          apiUrl={API_URL}
          onResponse={(response) => {
            console.log('AI Response:', response);
          }}
          onError={(error) => {
            console.error('Voice Mode Error:', error);
          }}
        />
      </div>
    </div>
  );
};





