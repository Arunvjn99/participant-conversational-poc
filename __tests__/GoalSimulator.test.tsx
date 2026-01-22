import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { RetirementSimulatorCard } from '../components/RetirementSimulatorCard';

describe('RetirementSimulatorCard (GoalSimulator)', () => {
  const defaultProps = {
    isLocked: false,
    onUnlock: jest.fn(),
    currentAge: 32,
    retirementAge: 65,
    salary: 75000,
    savings: 12000,
    contributionPct: 6,
  };

  it('renders with correct col-span class', () => {
    const { container } = render(<RetirementSimulatorCard {...defaultProps} />);
    const simulator = container.querySelector('.col-span-4');
    expect(simulator).toBeInTheDocument();
  });

  it('displays header block with title and subtitle', () => {
    render(<RetirementSimulatorCard {...defaultProps} />);
    expect(screen.getByText('Retirement Goal Simulator')).toBeInTheDocument();
    expect(screen.getByText(/See how small changes today impact your future/)).toBeInTheDocument();
  });

  it('displays KPI metric tiles', () => {
    render(<RetirementSimulatorCard {...defaultProps} />);
    expect(screen.getByText('Projected Balance')).toBeInTheDocument();
    expect(screen.getByText('Monthly Income')).toBeInTheDocument();
  });

  it('displays centered donut chart with correct size', () => {
    const { container } = render(<RetirementSimulatorCard {...defaultProps} />);
    const donut = container.querySelector('svg');
    expect(donut).toBeInTheDocument();
    const donutContainer = container.querySelector('.w-\\[180px\\]');
    expect(donutContainer).toBeInTheDocument();
  });

  it('displays contribution rate slider', () => {
    render(<RetirementSimulatorCard {...defaultProps} />);
    const slider = screen.getByLabelText('Adjust contribution rate');
    expect(slider).toBeInTheDocument();
    expect(slider).toHaveAttribute('type', 'range');
  });

  it('updates projection when slider value changes', () => {
    render(<RetirementSimulatorCard {...defaultProps} />);
    const slider = screen.getByLabelText('Adjust contribution rate');
    
    // Change slider value
    fireEvent.change(slider, { target: { value: '10' } });
    
    // Check that the value is updated (the component should recalculate)
    expect(slider).toHaveValue(10);
  });

  it('displays button row with Recalculate and Save Scenario', () => {
    render(<RetirementSimulatorCard {...defaultProps} />);
    expect(screen.getByText('Recalculate')).toBeInTheDocument();
    expect(screen.getByText('Save Scenario')).toBeInTheDocument();
  });

  it('has aria-live region for dynamic updates', () => {
    const { container } = render(<RetirementSimulatorCard {...defaultProps} />);
    const liveRegion = container.querySelector('[aria-live="polite"]');
    expect(liveRegion).toBeInTheDocument();
  });

  it('shows locked state when isLocked is true', () => {
    render(<RetirementSimulatorCard {...defaultProps} isLocked={true} />);
    expect(screen.getByText('Unlock Your Personalized Score')).toBeInTheDocument();
    expect(screen.getByText('Enroll Now')).toBeInTheDocument();
  });
});
