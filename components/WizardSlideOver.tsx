import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ArrowLeft, ArrowRight, Sparkles, Plus, Minus } from 'lucide-react';

export interface WizardData {
  currentAge?: number;
  retirementAge?: number;
  salary?: number;
  savings?: number;
  contributionPct?: number;
  riskProfile?: string;
}

interface WizardSlideOverProps {
  isOpen: boolean;
  onClose: () => Promise<void> | void;
  initialData?: Partial<WizardData>;
  onComplete: (data: WizardData) => void;
}

const TOTAL_STEPS = 6;
const STORAGE_KEY = 'wizard_draft';

// Focus trap hook
const useFocusTrap = (isActive: boolean, containerRef: React.RefObject<HTMLElement>) => {
  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const focusableElements = containerRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    firstElement?.focus();
    document.addEventListener('keydown', handleTab);

    return () => {
      document.removeEventListener('keydown', handleTab);
    };
  }, [isActive, containerRef]);
};

// Auto-save hook
const useAutoSave = (data: WizardData, currentStep: number) => {
  useEffect(() => {
    if (Object.keys(data).length > 0) {
      const draft = { ...data, _step: currentStep, _timestamp: Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    }
  }, [data, currentStep]);
};

// Mock AI suggestion function
const suggestWithAI = async (step: number, currentData: WizardData): Promise<Partial<WizardData>> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  if (step === 1) {
    return { currentAge: 30 };
  } else if (step === 2) {
    const age = currentData.currentAge || 30;
    return { retirementAge: Math.min(age + 35, 70) };
  }
  return {};
};

export const WizardSlideOver: React.FC<WizardSlideOverProps> = ({
  isOpen,
  onClose,
  initialData = {},
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<WizardData>(initialData);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [showDraftSaved, setShowDraftSaved] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load draft from localStorage on mount
  useEffect(() => {
    if (isOpen) {
      const draft = localStorage.getItem(STORAGE_KEY);
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          const { _step, _timestamp, ...draftData } = parsed;
          if (Object.keys(draftData).length > 0) {
            setData(draftData);
            if (_step) setCurrentStep(_step);
            setHasUnsavedChanges(true);
          }
        } catch (e) {
          console.error('Failed to load draft:', e);
        }
      }
    }
  }, [isOpen]);

  // Auto-save
  useAutoSave(data, currentStep);

  // Focus trap
  useFocusTrap(isOpen, containerRef);

  // Track changes
  useEffect(() => {
    if (isOpen && Object.keys(data).length > 0) {
      setHasUnsavedChanges(true);
    }
  }, [data, isOpen]);

  // Keyboard handlers
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (hasUnsavedChanges) {
          setShowCloseConfirm(true);
        } else {
          handleClose();
        }
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleBack();
      } else if (e.key === 'ArrowRight' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hasUnsavedChanges, currentStep]);

  // Prevent body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Show draft saved indicator
  useEffect(() => {
    if (showDraftSaved) {
      const timer = setTimeout(() => setShowDraftSaved(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showDraftSaved]);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<number, string> = { ...errors };
    
    if (step === 1) {
      if (!data.currentAge || data.currentAge < 18 || data.currentAge > 100) {
        newErrors[1] = 'Please enter a valid age between 18 and 100';
        setErrors(newErrors);
        return false;
      }
      delete newErrors[1];
    } else if (step === 2) {
      if (!data.retirementAge || data.retirementAge < 50 || data.retirementAge > 100) {
        newErrors[2] = 'Please enter a valid retirement age between 50 and 100';
        setErrors(newErrors);
        return false;
      }
      if (data.currentAge && data.retirementAge && data.retirementAge <= data.currentAge) {
        newErrors[2] = 'Retirement age must be greater than your current age';
        setErrors(newErrors);
        return false;
      }
      delete newErrors[2];
    } else if (step === 5) {
      if (data.contributionPct === undefined || data.contributionPct === null || data.contributionPct < 0 || data.contributionPct > 100) {
        newErrors[5] = 'Please enter a valid contribution percentage between 0 and 100';
        setErrors(newErrors);
        return false;
      }
      delete newErrors[5];
    }

    setErrors(newErrors);
    return true;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
      setShowDraftSaved(true);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    if (validateStep(currentStep)) {
      localStorage.removeItem(STORAGE_KEY);
      onComplete(data);
      handleClose();
    }
  };

  const handleClose = async () => {
    if (hasUnsavedChanges && !showCloseConfirm) {
      setShowCloseConfirm(true);
      return;
    }

    setIsSaving(false);
    setShowCloseConfirm(false);
    await onClose();
  };

  const handleSaveAndExit = async () => {
    setIsSaving(true);
    // Draft is already saved via auto-save
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsSaving(false);
    setShowCloseConfirm(false);
    await onClose();
  };

  const handleDiscard = async () => {
    localStorage.removeItem(STORAGE_KEY);
    setShowCloseConfirm(false);
    setHasUnsavedChanges(false);
    await onClose();
  };

  const handleAISuggest = async (step: number) => {
    setIsAILoading(true);
    try {
      const suggestions = await suggestWithAI(step, data);
      setData(prev => ({ ...prev, ...suggestions }));
      setShowDraftSaved(true);
    } catch (error) {
      console.error('AI suggestion failed:', error);
    } finally {
      setIsAILoading(false);
    }
  };

  const updateData = (key: keyof WizardData, value: any) => {
    setData(prev => ({ ...prev, [key]: value }));
    // Clear error for this step
    if (errors[currentStep]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[currentStep];
        return newErrors;
      });
    }
  };

  if (!isOpen) return null;

  const progress = (currentStep / TOTAL_STEPS) * 100;

  return (
    <>
      {/* Full-page Modal with Dashboard Background */}
      <div
        className="fixed inset-0 z-50 bg-gradient-to-br from-gray-50 via-blue-50/30 to-teal-50/20 overflow-y-auto"
        onClick={(e) => {
          // Close on backdrop click if no unsaved changes
          if (e.target === e.currentTarget && !hasUnsavedChanges) {
            handleClose();
          } else if (e.target === e.currentTarget) {
            setShowCloseConfirm(true);
          }
        }}
      >
        <div className="min-h-screen flex items-center justify-center p-4 py-8">
          {/* Modal Container */}
          <div
            ref={containerRef}
            className="w-full max-w-4xl bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-white/80 my-8 flex flex-col max-h-[90vh]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wizard-title"
            aria-describedby="wizard-description"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-gradient-to-r from-[#0A2B6B]/10 to-[#00B37E]/10 backdrop-blur-sm border-b border-gray-200 px-8 py-6 rounded-t-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <h2 id="wizard-title" className="text-2xl font-display font-bold text-gray-900">
                    Personalize Your Plan
                  </h2>
                  {showDraftSaved && (
                    <span className="text-xs text-[#00B37E] font-medium animate-fade-in bg-white/80 px-2 py-1 rounded-full">
                      ✓ Draft saved
                    </span>
                  )}
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-white/80 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                  aria-label="Close wizard"
                >
                  <X size={24} className="text-gray-600" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">Step {currentStep} of {TOTAL_STEPS}</span>
                <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0A2B6B] to-[#00B37E] transition-all duration-300 ease-out rounded-full"
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuenow={currentStep}
                    aria-valuemin={1}
                    aria-valuemax={TOTAL_STEPS}
                  />
                </div>
                <span className="text-sm text-gray-600 font-medium">{Math.round(progress)}%</span>
              </div>

              {/* Save & Exit Link */}
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleSaveAndExit}
                  disabled={isSaving}
                  className="text-sm text-[#0A2B6B] hover:text-blue-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded px-3 py-1.5 disabled:opacity-50 transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Save & Exit'}
                </button>
              </div>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto px-8 py-8">
              <p id="wizard-description" className="sr-only">
                Multi-step wizard to personalize your retirement plan
              </p>

              {/* Step 1: Current Age */}
              {currentStep === 1 && (
                <div className="space-y-6 max-w-2xl mx-auto">
                  <div>
                    <label htmlFor="currentAge" className="block text-lg font-display font-semibold text-gray-900 mb-3">
                      What is your current age?
                    </label>
                    <p className="text-sm text-gray-600 mb-8">
                      This helps us calculate how many years you have until retirement.
                    </p>
                    <div className="flex items-center gap-6">
                      <div className="flex-1">
                        <input
                          type="range"
                          id="currentAge"
                          min="18"
                          max="100"
                          value={data.currentAge || 30}
                          onChange={(e) => updateData('currentAge', parseInt(e.target.value))}
                          className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0A2B6B] focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                        />
                      </div>
                      <div className="w-32">
                        <input
                          type="number"
                          min="18"
                          max="100"
                          value={data.currentAge || 30}
                          onChange={(e) => updateData('currentAge', parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none text-center font-bold text-xl"
                        />
                      </div>
                    </div>
                    {errors[1] && (
                      <p className="mt-3 text-sm text-red-600 font-medium" role="alert">
                        {errors[1]}
                      </p>
                    )}
                    <button
                      onClick={() => handleAISuggest(1)}
                      disabled={isAILoading}
                      className="mt-6 text-sm text-gray-600 hover:text-[#0A2B6B] font-medium flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded-lg px-3 py-2 disabled:opacity-50 transition-colors"
                    >
                      <Sparkles size={16} className={isAILoading ? 'animate-spin' : ''} />
                      {isAILoading ? 'AI is thinking...' : 'Use AI to suggest'}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Retirement Age */}
              {currentStep === 2 && (
                <div className="space-y-6 max-w-2xl mx-auto">
                  <div>
                    <label htmlFor="retirementAge" className="block text-lg font-display font-semibold text-gray-900 mb-3">
                      What age do you plan to retire?
                    </label>
                    <p className="text-sm text-gray-600 mb-8">
                      Choose your target retirement age. Most people retire between 65 and 70.
                    </p>
                    <div className="flex items-center gap-6">
                      <div className="flex-1">
                        <input
                          type="range"
                          id="retirementAge"
                          min={data.currentAge ? data.currentAge + 1 : 50}
                          max="100"
                          value={data.retirementAge || 65}
                          onChange={(e) => updateData('retirementAge', parseInt(e.target.value))}
                          className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0A2B6B] focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2"
                        />
                      </div>
                      <div className="w-32">
                        <input
                          type="number"
                          min={data.currentAge ? data.currentAge + 1 : 50}
                          max="100"
                          value={data.retirementAge || 65}
                          onChange={(e) => updateData('retirementAge', parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none text-center font-bold text-xl"
                        />
                      </div>
                    </div>
                    {errors[2] && (
                      <p className="mt-3 text-sm text-red-600 font-medium" role="alert">
                        {errors[2]}
                      </p>
                    )}
                    <button
                      onClick={() => handleAISuggest(2)}
                      disabled={isAILoading}
                      className="mt-6 text-sm text-gray-600 hover:text-[#0A2B6B] font-medium flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded-lg px-3 py-2 disabled:opacity-50 transition-colors"
                    >
                      <Sparkles size={16} className={isAILoading ? 'animate-spin' : ''} />
                      {isAILoading ? 'AI is thinking...' : 'Use AI to suggest'}
                    </button>
                  </div>
                </div>
              )}

              {/* Steps 3-6: Placeholders */}
              {currentStep >= 3 && currentStep <= 6 && (
                <div className="space-y-6 max-w-2xl mx-auto">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-gray-900 mb-3">
                      Step {currentStep} Content
                    </h3>
                    <p className="text-gray-600 mb-6">
                      This is a placeholder for step {currentStep}. Add your form fields here.
                    </p>
                    {currentStep === 3 && (
                      <div className="mt-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Annual Salary
                        </label>
                        <input
                          type="number"
                          value={data.salary || ''}
                          onChange={(e) => updateData('salary', parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none"
                          placeholder="Enter your annual salary"
                        />
                      </div>
                    )}
                    {currentStep === 4 && (
                      <div className="mt-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Existing Savings
                        </label>
                        <input
                          type="number"
                          value={data.savings || ''}
                          onChange={(e) => updateData('savings', parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none"
                          placeholder="Enter your existing savings"
                        />
                      </div>
                    )}
                    {currentStep === 5 && (
                      <div className="mt-6">
                        <label className="block text-lg font-display font-semibold text-gray-900 mb-3">
                          What percentage of your salary would you like to contribute?
                        </label>
                        <p className="text-sm text-gray-600 mb-6">
                          Most employers recommend contributing at least enough to get the full employer match (typically 6%).
                        </p>
                        <div className="flex items-center gap-4 max-w-md">
                          {/* Decrease Button */}
                          <button
                            type="button"
                            onClick={() => {
                              const current = data.contributionPct || 0;
                              const newValue = Math.max(0, current - 1);
                              updateData('contributionPct', newValue);
                            }}
                            className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Decrease contribution percentage"
                            disabled={(data.contributionPct || 0) <= 0}
                          >
                            <Minus size={20} className="text-gray-700" />
                          </button>
                          
                          {/* Text Input */}
                          <div className="flex-1 relative">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={data.contributionPct || ''}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                const clampedValue = Math.max(0, Math.min(100, value));
                                updateData('contributionPct', clampedValue);
                              }}
                              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none text-center font-bold text-xl"
                              placeholder="0"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold pointer-events-none">
                              %
                            </span>
                          </div>
                          
                          {/* Increase Button */}
                          <button
                            type="button"
                            onClick={() => {
                              const current = data.contributionPct || 0;
                              const newValue = Math.min(100, current + 1);
                              updateData('contributionPct', newValue);
                            }}
                            className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Increase contribution percentage"
                            disabled={(data.contributionPct || 100) >= 100}
                          >
                            <Plus size={20} className="text-gray-700" />
                          </button>
                        </div>
                        <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                          <span>Recommended: 6-10%</span>
                          <span>•</span>
                          <span>Maximum: 100%</span>
                        </div>
                        {errors[5] && (
                          <p className="mt-3 text-sm text-red-600 font-medium" role="alert">
                            {errors[5]}
                          </p>
                        )}
                        <button
                          onClick={() => handleAISuggest(5)}
                          disabled={isAILoading}
                          className="mt-6 text-sm text-gray-600 hover:text-[#0A2B6B] font-medium flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded-lg px-3 py-2 disabled:opacity-50 transition-colors"
                        >
                          <Sparkles size={16} className={isAILoading ? 'animate-spin' : ''} />
                          {isAILoading ? 'AI is thinking...' : 'Use AI to suggest'}
                        </button>
                      </div>
                    )}
                    {currentStep === 6 && (
                      <div className="mt-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Risk Profile
                        </label>
                        <select
                          value={data.riskProfile || ''}
                          onChange={(e) => updateData('riskProfile', e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0A2B6B] focus:border-[#0A2B6B] outline-none"
                        >
                          <option value="">Select risk profile</option>
                          <option value="conservative">Conservative</option>
                          <option value="moderate">Moderate</option>
                          <option value="aggressive">Aggressive</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer - Action Buttons */}
            <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-8 py-6 rounded-b-2xl">
              <div className="flex items-center justify-between gap-4 max-w-2xl mx-auto">
                <button
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="flex items-center gap-2 px-6 py-3 text-gray-700 hover:text-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed font-semibold focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 rounded-xl transition-colors"
                  aria-label="Go to previous step"
                >
                  <ArrowLeft size={20} />
                  Back
                </button>

                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-8 py-3 bg-[#0A2B6B] text-white hover:bg-blue-700 font-semibold rounded-xl shadow-lg shadow-blue-500/30 focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 transition-colors"
                  aria-label={currentStep === TOTAL_STEPS ? 'Complete wizard' : 'Go to next step'}
                >
                  {currentStep === TOTAL_STEPS ? 'Finish' : 'Next'}
                  {currentStep !== TOTAL_STEPS && <ArrowRight size={20} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Close Confirmation Dialog */}
      {showCloseConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="bg-black/50 backdrop-blur-sm absolute inset-0" onClick={() => setShowCloseConfirm(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl p-6 max-w-md w-full border border-gray-200" role="dialog" aria-labelledby="confirm-title">
            <h3 id="confirm-title" className="text-lg font-semibold text-gray-900 mb-2">
              Unsaved Changes
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              You have unsaved changes. Would you like to save your draft and close, or discard your changes?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowCloseConfirm(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDiscard}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
              >
                Discard
              </button>
              <button
                onClick={handleSaveAndExit}
                disabled={isSaving}
                className="px-4 py-2 bg-[#0A2B6B] text-white hover:bg-blue-700 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-[#0A2B6B] focus:ring-offset-2 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save & Exit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
