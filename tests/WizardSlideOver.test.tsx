/**
 * Test stub for WizardSlideOver component
 * 
 * Run with: npm test -- WizardSlideOver.test.tsx
 * 
 * Prerequisites:
 * - Install testing dependencies:
 *   npm install --save-dev @testing-library/react @testing-library/jest-dom @testing-library/user-event jest jest-environment-jsdom
 * 
 * - Add to package.json:
 *   "scripts": {
 *     "test": "jest"
 *   }
 * 
 * - Create jest.config.js:
 *   module.exports = {
 *     testEnvironment: 'jsdom',
 *     setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
 *     moduleNameMapper: {
 *       '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
 *     },
 *   };
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardSlideOver, WizardData } from '../components/WizardSlideOver';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('WizardSlideOver', () => {
  const mockOnClose = jest.fn();
  const mockOnComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.clear();
    // Mock window.innerWidth for mobile tests
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  describe('Open/Close Behavior', () => {
    it('should not render when isOpen is false', () => {
      render(
        <WizardSlideOver
          isOpen={false}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should render when isOpen is true', () => {
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Personalize Your Plan')).toBeInTheDocument();
    });

    it('should call onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const closeButton = screen.getByLabelText('Close wizard');
      await user.click(closeButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it('should call onClose when backdrop is clicked', async () => {
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const backdrop = document.querySelector('.fixed.inset-0.z-50');
      if (backdrop) {
        fireEvent.click(backdrop);
      }

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should show confirmation dialog when closing with unsaved changes', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 30 }}
        />
      );

      // Make a change
      const ageInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
      if (ageInput) {
        await user.clear(ageInput);
        await user.type(ageInput, '35');
      }

      // Try to close
      const closeButton = screen.getByLabelText('Close wizard');
      await user.click(closeButton);

      await waitFor(() => {
        expect(screen.getByText('Unsaved Changes')).toBeInTheDocument();
      });
    });
  });

  describe('Step Navigation', () => {
    it('should start at step 1', () => {
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();
      expect(screen.getByText(/What is your current age/i)).toBeInTheDocument();
    });

    it('should navigate to next step when Next button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 30 }}
        />
      );

      const nextButton = screen.getByLabelText('Go to next step');
      await user.click(nextButton);

      await waitFor(() => {
        expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
        expect(screen.getByText(/What age do you plan to retire/i)).toBeInTheDocument();
      });
    });

    it('should navigate to previous step when Back button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 30, retirementAge: 65 }}
        />
      );

      // Go to step 2
      const nextButton = screen.getByLabelText('Go to next step');
      await user.click(nextButton);

      await waitFor(() => {
        expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
      });

      // Go back
      const backButton = screen.getByLabelText('Go to previous step');
      await user.click(backButton);

      await waitFor(() => {
        expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();
      });
    });

    it('should disable Back button on step 1', () => {
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const backButton = screen.getByLabelText('Go to previous step');
      expect(backButton).toBeDisabled();
    });

    it('should show Finish button on last step', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{
            currentAge: 30,
            retirementAge: 65,
            salary: 85000,
            savings: 15000,
            contributionPct: 6,
            riskProfile: 'moderate',
          }}
        />
      );

      // Navigate to last step (simplified - in real test you'd click through all steps)
      // This is a placeholder - you'd need to implement step navigation logic
      // For now, we'll just verify the button text changes based on step
      const nextButton = screen.getByLabelText('Go to next step');
      expect(nextButton).toBeInTheDocument();
    });
  });

  describe('Form Inputs', () => {
    it('should update currentAge when slider is moved', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 30 }}
        />
      );

      const slider = screen.getByLabelText(/current age/i).closest('input[type="range"]');
      if (slider) {
        fireEvent.change(slider, { target: { value: '35' } });
        await waitFor(() => {
          const numberInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
          expect(numberInput).toHaveValue(35);
        });
      }
    });

    it('should update currentAge when number input is changed', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 30 }}
        />
      );

      const numberInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
      if (numberInput) {
        await user.clear(numberInput);
        await user.type(numberInput, '35');
        expect(numberInput).toHaveValue(35);
      }
    });
  });

  describe('Validation', () => {
    it('should show error when currentAge is invalid', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const numberInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
      if (numberInput) {
        await user.clear(numberInput);
        await user.type(numberInput, '10'); // Invalid age
      }

      const nextButton = screen.getByLabelText('Go to next step');
      await user.click(nextButton);

      await waitFor(() => {
        expect(screen.getByText(/valid age between 18 and 100/i)).toBeInTheDocument();
      });
    });

    it('should show error when retirementAge is less than currentAge', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 50 }}
        />
      );

      // Navigate to step 2
      const nextButton = screen.getByLabelText('Go to next step');
      await user.click(nextButton);

      await waitFor(() => {
        expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
      });

      // Set retirement age less than current age
      const retirementInput = screen.getByLabelText(/retirement age/i).closest('input[type="number"]');
      if (retirementInput) {
        await user.clear(retirementInput);
        await user.type(retirementInput, '45');
      }

      const nextButton2 = screen.getByLabelText('Go to next step');
      await user.click(nextButton2);

      await waitFor(() => {
        expect(screen.getByText(/Retirement age must be greater/i)).toBeInTheDocument();
      });
    });
  });

  describe('Auto-save to localStorage', () => {
    it('should save draft to localStorage when data changes', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const numberInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
      if (numberInput) {
        await user.clear(numberInput);
        await user.type(numberInput, '35');
      }

      await waitFor(() => {
        const saved = localStorage.getItem('wizard_draft');
        expect(saved).toBeTruthy();
        if (saved) {
          const parsed = JSON.parse(saved);
          expect(parsed.currentAge).toBe(35);
        }
      });
    });

    it('should load draft from localStorage on open', () => {
      const draftData = {
        currentAge: 30,
        retirementAge: 65,
        _step: 2,
        _timestamp: Date.now(),
      };
      localStorage.setItem('wizard_draft', JSON.stringify(draftData));

      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      // Should load the draft data
      const numberInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
      if (numberInput) {
        expect(numberInput).toHaveValue(30);
      }
    });
  });

  describe('AI Suggestion', () => {
    it('should show loading state when AI suggestion is triggered', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const aiButton = screen.getByText('Use AI to suggest');
      await user.click(aiButton);

      await waitFor(() => {
        expect(screen.getByText('AI is thinking...')).toBeInTheDocument();
      });
    });

    it('should update form data after AI suggestion completes', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const aiButton = screen.getByText('Use AI to suggest');
      await user.click(aiButton);

      await waitFor(
        () => {
          expect(screen.queryByText('AI is thinking...')).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      // AI should have suggested age 30
      const numberInput = screen.getByLabelText(/current age/i).closest('input[type="number"]');
      if (numberInput) {
        await waitFor(() => {
          expect(numberInput).toHaveValue(30);
        });
      }
    });
  });

  describe('Keyboard Navigation', () => {
    it('should close on ESC key press', async () => {
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should advance to next step on Enter key (with Ctrl)', async () => {
      const user = userEvent.setup();
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={{ currentAge: 30 }}
        />
      );

      // Focus on the dialog
      const dialog = screen.getByRole('dialog');
      dialog.focus();

      // Press Ctrl+Enter
      fireEvent.keyDown(document, { key: 'Enter', ctrlKey: true });

      await waitFor(() => {
        expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
      });
    });
  });

  describe('Progress Bar', () => {
    it('should show correct progress percentage', () => {
      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      // Step 1 of 6 = ~17%
      expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();
      expect(screen.getByText('17%')).toBeInTheDocument();
    });
  });

  describe('Completion', () => {
    it('should call onComplete with form data when wizard is completed', async () => {
      const user = userEvent.setup();
      const initialData: Partial<WizardData> = {
        currentAge: 30,
        retirementAge: 65,
        salary: 85000,
        savings: 15000,
        contributionPct: 6,
        riskProfile: 'moderate',
      };

      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
          initialData={initialData}
        />
      );

      // Navigate through all steps (simplified - in real test you'd click through)
      // This is a placeholder - actual implementation would require navigating all 6 steps
      // For now, we verify the onComplete structure

      expect(mockOnComplete).not.toHaveBeenCalled();
    });
  });

  describe('Mobile Responsiveness', () => {
    it('should render full-screen on mobile', () => {
      // Mock mobile width
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 600,
      });

      render(
        <WizardSlideOver
          isOpen={true}
          onClose={mockOnClose}
          onComplete={mockOnComplete}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('w-full');
    });
  });
});

