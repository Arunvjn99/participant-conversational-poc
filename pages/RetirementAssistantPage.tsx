/**
 * Retirement Assistant Page
 * Full-page voice-first retirement assistant.
 * Page scrolls; VoiceAssistant uses min-h-screen and sticky input (no inner scroll).
 */

import React from 'react';
import { RetirementAssistant } from '../components/RetirementAssistant';
import VoiceAssistant from '../components/VoiceAssistant';

export const RetirementAssistantPage: React.FC = () => {
  // Use the new VoiceAssistant component (rule-based)
  // To use the LLM-based RetirementAssistant, change this to <RetirementAssistant />
  return (
    <div className="min-h-screen w-full relative overflow-x-hidden bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <VoiceAssistant />
    </div>
  );
  
  // Uncomment below to use the LLM-based RetirementAssistant instead:
  // return (
  //   <RetirementAssistant
  //     onResponse={(response) => {
  //       console.log('AI Response:', response);
  //     }}
  //     onError={(error) => {
  //       console.error('Retirement Assistant Error:', error);
  //     }}
  //   />
  // );
};
