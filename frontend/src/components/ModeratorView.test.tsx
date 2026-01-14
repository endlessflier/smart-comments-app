import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ModeratorView from './ModeratorView';
import * as api from '../services/api';

// Mock the API module
jest.mock('../services/api');

const mockComments = [
  {
    id: 1,
    post: 1,
    author: 'John Doe',
    text: 'Great post!',
    created_at: '2024-01-15T10:00:00Z',
    flagged: false,
  },
  {
    id: 2,
    post: 1,
    author: 'Bad User',
    text: 'Inappropriate comment',
    created_at: '2024-01-15T11:00:00Z',
    flagged: true,
  },
  {
    id: 3,
    post: 2,
    author: 'Jane Smith',
    text: 'Another bad comment',
    created_at: '2024-01-15T12:00:00Z',
    flagged: true,
  },
];

describe('ModeratorView Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders moderator dashboard title', async () => {
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    expect(screen.getByText(/moderator dashboard/i)).toBeInTheDocument();
  });

  test('displays statistics correctly', async () => {
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument(); // Total
      expect(screen.getByText('2')).toBeInTheDocument(); // Flagged
      expect(screen.getByText('1')).toBeInTheDocument(); // Safe
    });

    expect(screen.getByText(/total comments/i)).toBeInTheDocument();
    expect(screen.getByText(/flagged for review/i)).toBeInTheDocument();
    expect(screen.getByText(/safe comments/i)).toBeInTheDocument();
  });

  test('loads all comments by default', async () => {
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(api.fetchComments).toHaveBeenCalledWith({});
      expect(screen.getByText('Great post!')).toBeInTheDocument();
      expect(screen.getByText('Inappropriate comment')).toBeInTheDocument();
    });
  });

  test('filters to show only flagged comments', async () => {
    const user = userEvent.setup();
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(screen.getByText('Great post!')).toBeInTheDocument();
    });

    // Click "Flagged Only" button
    const flaggedButton = screen.getByRole('button', { name: /flagged only/i });
    
    (api.fetchComments as jest.Mock).mockResolvedValue(
      mockComments.filter(c => c.flagged)
    );
    
    await user.click(flaggedButton);

    await waitFor(() => {
      expect(api.fetchComments).toHaveBeenCalledWith({ flagged: true });
    });
  });

  test('filters to show only safe comments', async () => {
    const user = userEvent.setup();
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(screen.getByText('Great post!')).toBeInTheDocument();
    });

    // Click "Safe Only" button
    const safeButton = screen.getByRole('button', { name: /safe only/i });
    
    (api.fetchComments as jest.Mock).mockResolvedValue(
      mockComments.filter(c => !c.flagged)
    );
    
    await user.click(safeButton);

    await waitFor(() => {
      expect(api.fetchComments).toHaveBeenCalledWith({ flagged: false });
    });
  });

  test('shows active state on filter buttons', async () => {
    const user = userEvent.setup();
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      const allButton = screen.getByRole('button', { name: /all comments/i });
      expect(allButton).toHaveClass('active');
    });

    const flaggedButton = screen.getByRole('button', { name: /flagged only/i });
    await user.click(flaggedButton);

    await waitFor(() => {
      expect(flaggedButton).toHaveClass('active');
    });
  });

  test('displays loading state', () => {
    (api.fetchComments as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(<ModeratorView />);

    expect(screen.getByText(/loading comments/i)).toBeInTheDocument();
  });

  test('displays error message on fetch failure', async () => {
    (api.fetchComments as jest.Mock).mockRejectedValue(
      new Error('Failed to fetch')
    );

    render(<ModeratorView />);

    await waitFor(() => {
      expect(
        screen.getByText(/failed to load comments/i)
      ).toBeInTheDocument();
    });
  });

  test('displays empty state when no comments match filter', async () => {
    (api.fetchComments as jest.Mock).mockResolvedValue([]);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(screen.getByText(/no comments found/i)).toBeInTheDocument();
    });
  });

  test('shows status badges correctly', async () => {
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      const flaggedBadges = screen.getAllByText(/⚠️ flagged/i);
      expect(flaggedBadges).toHaveLength(2);

      const safeBadges = screen.getAllByText(/✓ safe/i);
      expect(safeBadges).toHaveLength(1);
    });
  });

  test('displays comment metadata', async () => {
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(screen.getByText(/comment #1/i)).toBeInTheDocument();
      const postIdElements = screen.getAllByText(/post id: 1/i);
      expect(postIdElements.length).toBeGreaterThan(0);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  test('updates statistics when filter changes', async () => {
    const user = userEvent.setup();
    (api.fetchComments as jest.Mock).mockResolvedValue(mockComments);

    render(<ModeratorView />);

    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument(); // Total
    });

    // Filter to flagged only
    const flaggedComments = mockComments.filter(c => c.flagged);
    (api.fetchComments as jest.Mock).mockResolvedValue(flaggedComments);

    const flaggedButton = screen.getByRole('button', { name: /flagged only/i });
    await user.click(flaggedButton);

    await waitFor(() => {
      const twoElements = screen.getAllByText('2');
      expect(twoElements.length).toBeGreaterThan(0); // Total and flagged counts both show 2
    });
  });
});

