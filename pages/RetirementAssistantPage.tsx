/**
 * Retirement Assistant Page
 * Full-page voice-first retirement assistant
 */

import React from 'react';
import { RetirementAssistant } from '../components/RetirementAssistant';
import VoiceAssistant from '../components/VoiceAssistant';

export const RetirementAssistantPage: React.FC = () => {
  // Use the new VoiceAssistant component (rule-based)
  // To use the LLM-based RetirementAssistant, change this to <RetirementAssistant />
  return <VoiceAssistant />;
  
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
