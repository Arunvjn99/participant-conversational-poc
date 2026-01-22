/**
 * Dashboard component tests
 * 
 * Run with: npm test -- Dashboard.test.tsx
 */

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { Dashboard } from '../pages/Dashboard.tsx';

// Mock the API hooks
jest.mock('../hooks/useApi', () => ({
  getPerformance: jest.fn(() =>
    Promise.resolve({
      data: {
        ytd: 8.2,
        oneYear: 12.5,
        threeYear: 10.8,
        annualized: 10.3,
        sparkline: [],
      },
    })
  ),
  getTransactions: jest.fn(() =>
    Promise.resolve({
      data: [
        { id: '1', date: '2024-08-15', type: 'contribution', amount: 500, source: 'Payroll' },
        { id: '2', date: '2024-08-15', type: 'match', amount: 500, source: 'Employer Match' },
      ],
    })
  ),
  getLessons: jest.fn(() =>
    Promise.resolve({
      data: [
        { id: '1', title: 'Test Lesson', type: 'video', length: '5 min', difficulty: 'beginner' },
      ],
    })
  ),
  getBenchmarks: jest.fn(() =>
    Promise.resolve({
      data: {
        percentile: 62,
        medianContribution: 6.5,
        userContribution: 8.0,
      },
    })
  ),
  postLearningComplete: jest.fn(() => Promise.resolve({ data: { success: true } })),
}));

// Mock the Header component
jest.mock('../components/Header', () => ({
  Header: ({ children }: any) => <div data-testid="header">{children}</div>,
  NavItem: {},
}));

describe('Dashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dashboard page with HeroReadinessCard', async () => {
    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Readiness/i)).toBeInTheDocument();
    });
  });

  it('opens Goal Simulator modal when Simulate button is clicked', async () => {
    render(<Dashboard />);

    await waitFor(() => {
      const simulateButton = screen.getByText(/Simulate/i);
      expect(simulateButton).toBeInTheDocument();
    });

    const simulateButton = screen.getByText(/Simulate/i);
    fireEvent.click(simulateButton);

    await waitFor(() => {
      expect(screen.getByText(/Goal Simulator/i)).toBeInTheDocument();
    });
  });

  it('displays Recent Transactions with mocked data', async () => {
    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Recent Transactions/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/Payroll/i)).toBeInTheDocument();
    });
  });

  it('renders all main dashboard components', async () => {
    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Rate of Return/i)).toBeInTheDocument();
      expect(screen.getByText(/Recent Transactions/i)).toBeInTheDocument();
      expect(screen.getByText(/Recommended Learning/i)).toBeInTheDocument();
      expect(screen.getByText(/Next Best Actions/i)).toBeInTheDocument();
      expect(screen.getByText(/AI Insights/i)).toBeInTheDocument();
      expect(screen.getByText(/Peer Benchmark/i)).toBeInTheDocument();
      expect(screen.getByText(/Milestones/i)).toBeInTheDocument();
    });
  });
});
