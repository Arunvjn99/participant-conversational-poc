/**
 * Hero Readiness Panel Tests
 * Jest + React Testing Library
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HeroReadinessPanel } from '../components/HeroReadinessPanel';

// Mock the useSimulation hook
jest.mock('../hooks/useSimulation', () => ({
  useSimulation: () => ({
    simulate: jest.fn(),
    loading: false,
    result: null,
  }),
}));

describe('HeroReadinessPanel', () => {
  const defaultProps = {
    projectedBalance: 1250000,
    monthlyIncome: 4200,
    replacementRate: 59,
    readinessScore: 72,
    goalProgressPct: 72,
    variant: 'ontrack' as const,
  };

  it('renders projected balance', () => {
    render(<HeroReadinessPanel {...defaultProps} />);
    expect(screen.getByText(/Projected Balance/i)).toBeInTheDocument();
    expect(screen.getByText(/\$1,250,000/)).toBeInTheDocument();
  });

  it('renders donut with accessibility attributes', () => {
    render(<HeroReadinessPanel {...defaultProps} />);
    const donut = screen.getByRole('img');
    expect(donut).toHaveAttribute('aria-label', 'Readiness: 72 out of 100');
  });

  it('renders monthly income metric', () => {
    render(<HeroReadinessPanel {...defaultProps} />);
    expect(screen.getByText(/Monthly Income/i)).toBeInTheDocument();
    expect(screen.getByText(/\$4,200/)).toBeInTheDocument();
  });

  it('renders replacement rate metric', () => {
    render(<HeroReadinessPanel {...defaultProps} />);
    expect(screen.getByText(/Replacement Rate/i)).toBeInTheDocument();
    expect(screen.getByText(/\+59\.0%/)).toBeInTheDocument();
  });

  it('renders goal progress bar', () => {
    render(<HeroReadinessPanel {...defaultProps} />);
    expect(screen.getByText(/Goal Progress/i)).toBeInTheDocument();
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '72');
  });

  it('calls onSimulateClick when Simulate button is clicked', () => {
    const handleSimulate = jest.fn();
    render(<HeroReadinessPanel {...defaultProps} onSimulateClick={handleSimulate} />);
    
    const simulateButton = screen.getByLabelText(/Open goal simulator/i);
    fireEvent.click(simulateButton);
    
    expect(handleSimulate).toHaveBeenCalledTimes(1);
  });

  it('calls onDownloadClick when Download button is clicked', () => {
    const handleDownload = jest.fn();
    render(<HeroReadinessPanel {...defaultProps} onDownloadClick={handleDownload} />);
    
    const downloadButton = screen.getByLabelText(/Download retirement summary/i);
    fireEvent.click(downloadButton);
    
    expect(handleDownload).toHaveBeenCalledTimes(1);
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(<HeroReadinessPanel {...defaultProps} variant="ontrack" />);
    expect(screen.getByRole('img')).toBeInTheDocument();

    rerender(<HeroReadinessPanel {...defaultProps} variant="attention" />);
    expect(screen.getByRole('img')).toBeInTheDocument();

    rerender(<HeroReadinessPanel {...defaultProps} variant="atrisk" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('displays readiness score in donut center', () => {
    render(<HeroReadinessPanel {...defaultProps} readinessScore={85} />);
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('Readiness')).toBeInTheDocument();
  });

  it('handles keyboard navigation on CTA buttons', () => {
    render(<HeroReadinessPanel {...defaultProps} />);
    
    const simulateButton = screen.getByLabelText(/Open goal simulator/i);
    simulateButton.focus();
    expect(simulateButton).toHaveFocus();
    
    fireEvent.keyDown(simulateButton, { key: 'Enter' });
    // Button should be accessible via keyboard
  });
});

