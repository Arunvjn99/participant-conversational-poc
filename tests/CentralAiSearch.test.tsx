/**
 * CentralAiSearch Component Tests
 * Jest + React Testing Library skeleton tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CentralAiSearch } from '../components/CentralAiSearch';

// Mock the hooks
jest.mock('../hooks/useAiAssistant', () => ({
  useAiAssistant: () => ({
    getSuggestions: jest.fn().mockResolvedValue([
      'How much will I have at retirement?',
      'What contribution rate is recommended?',
    ]),
    queryAssistant: jest.fn().mockResolvedValue({
      id: 'test-1',
      answer: 'Test answer',
      confidence: 0.9,
      provenance: 'llm',
      timestamp: new Date(),
    }),
    explainAnswer: jest.fn().mockResolvedValue('Extended explanation'),
  }),
}));

jest.mock('../hooks/useKeyboardShortcuts', () => ({
  useKeyboardShortcuts: jest.fn(),
}));

describe('CentralAiSearch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders floating pill by default', () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    expect(pill).toBeInTheDocument();
  });

  it('expands to search bar when pill is clicked', () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    fireEvent.click(pill);

    // Should show search input
    const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
    expect(searchInput).toBeInTheDocument();
  });

  it('opens search bar when "/" key is pressed', async () => {
    render(<CentralAiSearch />);
    
    // Simulate '/' key press
    fireEvent.keyDown(document, { key: '/' });

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
      expect(searchInput).toBeInTheDocument();
    });
  });

  it('shows suggestions when typing in search bar', async () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    fireEvent.click(pill);

    const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
    fireEvent.change(searchInput, { target: { value: 'how much' } });

    await waitFor(() => {
      // Suggestions should appear
      const suggestions = screen.queryAllByRole('option');
      expect(suggestions.length).toBeGreaterThan(0);
    });
  });

  it('opens panel when Enter is pressed with query', async () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    fireEvent.click(pill);

    const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
    fireEvent.change(searchInput, { target: { value: 'test query' } });
    fireEvent.keyDown(searchInput, { key: 'Enter' });

    await waitFor(() => {
      // Panel should open
      const panel = screen.getByLabelText('AI Assistant');
      expect(panel).toBeInTheDocument();
    });
  });

  it('closes search bar when Escape is pressed', () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    fireEvent.click(pill);

    const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
    fireEvent.keyDown(searchInput, { key: 'Escape' });

    // Should return to pill view
    expect(screen.queryByPlaceholderText(/Ask about your plan/)).not.toBeInTheDocument();
  });

  it('navigates suggestions with arrow keys', async () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    fireEvent.click(pill);

    const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
    fireEvent.change(searchInput, { target: { value: 'how' } });

    await waitFor(() => {
      fireEvent.keyDown(searchInput, { key: 'ArrowDown' });
      const suggestions = screen.getAllByRole('option');
      expect(suggestions[0]).toHaveAttribute('aria-selected', 'true');
    });
  });

  it('selects suggestion when clicked', async () => {
    render(<CentralAiSearch />);
    const pill = screen.getByLabelText('Open AI Assistant');
    fireEvent.click(pill);

    const searchInput = screen.getByPlaceholderText(/Ask about your plan/);
    fireEvent.change(searchInput, { target: { value: 'how' } });

    await waitFor(async () => {
      const suggestions = screen.getAllByRole('option');
      if (suggestions.length > 0) {
        fireEvent.click(suggestions[0]);
        
        // Panel should open with selected suggestion
        await waitFor(() => {
          const panel = screen.getByLabelText('AI Assistant');
          expect(panel).toBeInTheDocument();
        });
      }
    });
  });
});

