import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReturnChart } from '../components/dashboard/ReturnChart';

describe('ReturnChart', () => {
  const mockReturns = {
    '5Y': [95000, 98000, 102000, 110000, 125000],
    '1Y': [110000, 112000, 115000, 120000, 125000],
    '6M': [120000, 121000, 122500, 123500, 124000, 125000],
  };

  it('renders the chart container with correct constraints', () => {
    render(<ReturnChart returns={mockReturns} />);
    const container = screen.getByText('Rate of Return').closest('div');
    expect(container).toHaveClass('min-h-[300px]');
    expect(container).toHaveClass('max-h-[380px]');
  });

  it('renders time period toggles', () => {
    render(<ReturnChart returns={mockReturns} />);
    expect(screen.getByText('5Y')).toBeInTheDocument();
    expect(screen.getByText('1Y')).toBeInTheDocument();
    expect(screen.getByText('6M')).toBeInTheDocument();
  });

  it('has correct col-span class', () => {
    const { container } = render(<ReturnChart returns={mockReturns} />);
    const chartContainer = container.querySelector('.col-span-8');
    expect(chartContainer).toBeInTheDocument();
  });

  it('displays chart with fixed height', () => {
    const { container } = render(<ReturnChart returns={mockReturns} />);
    const chartArea = container.querySelector('.recharts-responsive-container');
    expect(chartArea).toBeInTheDocument();
  });
});
