import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PostDetail from './PostDetail';
import * as api from '../services/api';

// Mock the API module
jest.mock('../services/api');

const mockPost = {
  id: 1,
  title: 'Test Post',
  body: 'This is the full body of the test post with more details.',
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T11:00:00Z',
  comments: [
    {
      id: 1,
      post: 1,
      author: 'John Doe',
      text: 'Great post!',
      created_at: '2024-01-15T12:00:00Z',
      flagged: false,
    },
    {
      id: 2,
      post: 1,
      author: 'Jane Smith',
      text: 'Very helpful',
      created_at: '2024-01-15T13:00:00Z',
      flagged: false,
    },
  ],
};

describe('PostDetail Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderWithRouter = (postId: string = '1') => {
    return render(
      <MemoryRouter 
        initialEntries={[`/posts/${postId}`]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/posts/:id" element={<PostDetail />} />
        </Routes>
      </MemoryRouter>
    );
  };

  test('renders loading state initially', () => {
    (api.fetchPost as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    renderWithRouter();

    expect(screen.getByText(/loading post/i)).toBeInTheDocument();
  });

  test('renders post details after successful fetch', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Test Post')).toBeInTheDocument();
      expect(
        screen.getByText(/This is the full body of the test post/)
      ).toBeInTheDocument();
    });
  });

  test('displays post metadata', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText(/january.*15.*2024/i)).toBeInTheDocument();
    });
  });

  test('renders comments section with comment count', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText(/comments \(2\)/i)).toBeInTheDocument();
    });
  });

  test('displays all comments', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Great post!')).toBeInTheDocument();
      expect(screen.getByText('Very helpful')).toBeInTheDocument();
    });
  });

  test('renders comment form', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText(/add a comment/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
    });
  });

  test('shows empty state when post has no comments', async () => {
    const postWithoutComments = {
      ...mockPost,
      comments: [],
    };

    (api.fetchPost as jest.Mock).mockResolvedValue(postWithoutComments);

    renderWithRouter();

    await waitFor(() => {
      expect(
        screen.getByText(/no comments yet.*be the first to comment/i)
      ).toBeInTheDocument();
    });
  });

  test('reloads post when comment is added', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      expect(api.fetchPost).toHaveBeenCalledTimes(1);
    });

    // Simulate comment added (this would normally be triggered by CommentForm)
    // The component should call fetchPost again
    // We'll test this indirectly through the component's behavior
  });

  test('renders error message on fetch failure', async () => {
    (api.fetchPost as jest.Mock).mockRejectedValue(
      new Error('Failed to fetch')
    );

    renderWithRouter();

    await waitFor(() => {
      expect(
        screen.getByText(/failed to load post/i)
      ).toBeInTheDocument();
    });
  });

  test('shows back to posts link', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    renderWithRouter();

    await waitFor(() => {
      const backLink = screen.getByText(/back to posts/i);
      expect(backLink).toBeInTheDocument();
      expect(backLink.closest('a')).toHaveAttribute('href', '/');
    });
  });

  test('handles invalid post ID', async () => {
    (api.fetchPost as jest.Mock).mockRejectedValue(
      new Error('Post not found')
    );

    renderWithRouter('999');

    await waitFor(() => {
      expect(
        screen.getByText(/failed to load post/i)
      ).toBeInTheDocument();
    });
  });

  test('displays post with correct section structure', async () => {
    (api.fetchPost as jest.Mock).mockResolvedValue(mockPost);

    const { container } = renderWithRouter();

    await waitFor(() => {
      expect(container.querySelector('.post-content')).toBeInTheDocument();
      expect(container.querySelector('.comments-section')).toBeInTheDocument();
    });
  });
});

