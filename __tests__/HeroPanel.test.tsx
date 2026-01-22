/**
 * Unit tests for HeroPanel component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { HeroPanel } from '../components/dashboard/HeroPanel';

describe('HeroPanel', () => {
  const defaultProps = {
    firstName: 'Satish',
    totalBalance: 170000,
    vestedBalance: 143000,
    readinessScore: 72,
    projectedBalance: 1250000,
    monthlyIncome: 5000,
    replacementRate: 75,
    gapOrSurplus: 0,
    aiInsight: 'Test insight',
    onImproveContribution: jest.fn(),
    onOptimizeInvestments: jest.fn(),
    onViewStatement: jest.fn(),
  };

  it('should render greeting with first name', () => {
    render(<HeroPanel {...defaultProps} />);
    expect(screen.getByText(/Hello, Satish/i)).toBeInTheDocument();
  });

  it('should display total balance', () => {
    render(<HeroPanel {...defaultProps} />);
    expect(screen.getByText(/\$170,000/)).toBeInTheDocument();
  });

  it('should display readiness score', () => {
    render(<HeroPanel {...defaultProps} />);
    expect(screen.getByText('72')).toBeInTheDocument();
  });

  it('should show "On Track" status for score >= 70', () => {
    render(<HeroPanel {...defaultProps} readinessScore={72} />);
    expect(screen.getByText('On Track')).toBeInTheDocument();
  });

  it('should show "Needs Attention" status for score < 70', () => {
    render(<HeroPanel {...defaultProps} readinessScore={65} />);
    expect(screen.getByText('Needs Attention')).toBeInTheDocument();
  });

  it('should display projected balance', () => {
    render(<HeroPanel {...defaultProps} />);
    expect(screen.getByText(/\$1,250,000/)).toBeInTheDocument();
  });

  it('should have accessible readiness score', () => {
    render(<HeroPanel {...defaultProps} />);
    const scoreElement = screen.getByLabelText(/readiness score/i);
    expect(scoreElement).toBeInTheDocument();
  });
});

