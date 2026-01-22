/**
 * Hook to retrieve wizard answers
 * Returns wizard answers if present, otherwise null
 * 
 * TODO: Replace localStorage with real API call:
 * const response = await fetch('/api/user/wizard');
 * return response.json();
 */

import { useState, useEffect } from 'react';

export interface WizardAnswers {
  currentAge: number;
  retirementAge: number;
  salary: number;
  savings: number;
  contributionPct: number;
  allocationMix: string;
}

export const useWizardAnswers = (): WizardAnswers | null => {
  const [answers, setAnswers] = useState<WizardAnswers | null>(null);

  useEffect(() => {
    // Check localStorage for wizard answers
    const stored = localStorage.getItem('wizard_answers') || localStorage.getItem('wizard_data');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Map wizard data to WizardAnswers format
        const wizardAnswers: WizardAnswers = {
          currentAge: parsed.currentAge || parsed.age || 30,
          retirementAge: parsed.retirementAge || 65,
          salary: parsed.salary || parsed.annualSalary || 85000,
          savings: parsed.savings || parsed.existingSavings || 15000,
          contributionPct: parsed.contributionPct || parsed.contributionRate || 6,
          allocationMix: parsed.allocationMix || parsed.riskProfile || 'Balanced',
        };
        setAnswers(wizardAnswers);
      } catch (e) {
        console.error('Failed to parse wizard answers:', e);
      }
    }
  }, []);

  return answers;
};

