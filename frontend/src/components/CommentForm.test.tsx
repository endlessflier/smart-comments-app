import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CommentForm from './CommentForm';
import * as api from '../services/api';

// Mock the API module
jest.mock('../services/api');

// Mock window.alert
global.alert = jest.fn();

describe('CommentForm Component', () => {
  const mockOnCommentAdded = jest.fn();
  const postId = 1;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders form with all fields', () => {
    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/comment/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit comment/i })).toBeInTheDocument();
  });

  test('submits comment successfully', async () => {
    const user = userEvent.setup();
    const mockComment = {
      id: 1,
      post: postId,
      author: 'John Doe',
      text: 'Great post!',
      created_at: '2024-01-15T10:00:00Z',
      flagged: false,
    };

    (api.addComment as jest.Mock).mockResolvedValue(mockComment);

    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    // Fill in the form
    await user.type(screen.getByLabelText(/your name/i), 'John Doe');
    await user.type(screen.getByLabelText(/comment/i), 'Great post!');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /submit comment/i }));

    await waitFor(() => {
      expect(api.addComment).toHaveBeenCalledWith(postId, {
        author: 'John Doe',
        text: 'Great post!',
      });
      expect(mockOnCommentAdded).toHaveBeenCalled();
      expect(screen.getByText(/comment submitted successfully/i)).toBeInTheDocument();
    });
  });

  test('shows error for empty fields', async () => {
    const user = userEvent.setup();

    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    // Try to submit without filling fields
    await user.click(screen.getByRole('button', { name: /submit comment/i }));

    await waitFor(() => {
      expect(screen.getByText(/please fill in all fields/i)).toBeInTheDocument();
    });

    expect(api.addComment).not.toHaveBeenCalled();
  });

  test('clears form after successful submission', async () => {
    const user = userEvent.setup();
    const mockComment = {
      id: 1,
      post: postId,
      author: 'John Doe',
      text: 'Great post!',
      created_at: '2024-01-15T10:00:00Z',
      flagged: false,
    };

    (api.addComment as jest.Mock).mockResolvedValue(mockComment);

    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    const nameInput = screen.getByLabelText(/your name/i) as HTMLInputElement;
    const commentInput = screen.getByLabelText(/comment/i) as HTMLTextAreaElement;

    await user.type(nameInput, 'John Doe');
    await user.type(commentInput, 'Great post!');
    await user.click(screen.getByRole('button', { name: /submit comment/i }));

    await waitFor(() => {
      expect(nameInput.value).toBe('');
      expect(commentInput.value).toBe('');
    });
  });

  test('shows alert when comment is flagged', async () => {
    const user = userEvent.setup();
    const mockFlaggedComment = {
      id: 1,
      post: postId,
      author: 'Bad User',
      text: 'Bad comment',
      created_at: '2024-01-15T10:00:00Z',
      flagged: true,
    };

    (api.addComment as jest.Mock).mockResolvedValue(mockFlaggedComment);

    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    await user.type(screen.getByLabelText(/your name/i), 'Bad User');
    await user.type(screen.getByLabelText(/comment/i), 'Bad comment');
    await user.click(screen.getByRole('button', { name: /submit comment/i }));

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith(
        expect.stringContaining('flagged for moderator review')
      );
    });
  });

  test('shows error message on API failure', async () => {
    const user = userEvent.setup();
    (api.addComment as jest.Mock).mockRejectedValue(
      new Error('API Error')
    );

    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    await user.type(screen.getByLabelText(/your name/i), 'John Doe');
    await user.type(screen.getByLabelText(/comment/i), 'Great post!');
    await user.click(screen.getByRole('button', { name: /submit comment/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/failed to submit comment/i)
      ).toBeInTheDocument();
    });
  });

  test('disables form while submitting', async () => {
    const user = userEvent.setup();
    (api.addComment as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(
      <CommentForm postId={postId} onCommentAdded={mockOnCommentAdded} />
    );

    await user.type(screen.getByLabelText(/your name/i), 'John Doe');
    await user.type(screen.getByLabelText(/comment/i), 'Great post!');
    
    const submitButton = screen.getByRole('button', { name: /submit comment/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByLabelText(/your name/i)).toBeDisabled();
      expect(screen.getByLabelText(/comment/i)).toBeDisabled();
      expect(screen.getByRole('button', { name: /submitting/i })).toBeDisabled();
    });
  });
});

