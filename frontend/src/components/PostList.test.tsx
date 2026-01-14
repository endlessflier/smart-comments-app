import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PostList from './PostList';
import * as api from '../services/api';

// Mock the API module
jest.mock('../services/api');

const mockPosts = [
  {
    id: 1,
    title: 'Test Post 1',
    body: 'This is the body of test post 1',
    created_at: '2024-01-15T10:00:00Z',
    comments_count: 5,
  },
  {
    id: 2,
    title: 'Test Post 2',
    body: 'This is the body of test post 2',
    created_at: '2024-01-16T10:00:00Z',
    comments_count: 3,
  },
];

describe('PostList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', () => {
    (api.fetchPosts as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <PostList />
      </BrowserRouter>
    );

    expect(screen.getByText(/loading posts/i)).toBeInTheDocument();
  });

  test('renders posts after successful fetch', async () => {
    (api.fetchPosts as jest.Mock).mockResolvedValue(mockPosts);

    render(
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <PostList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Post 1')).toBeInTheDocument();
      expect(screen.getByText('Test Post 2')).toBeInTheDocument();
    });

    expect(screen.getByText(/5 comments/i)).toBeInTheDocument();
    expect(screen.getByText(/3 comments/i)).toBeInTheDocument();
  });

  test('renders error message on fetch failure', async () => {
    (api.fetchPosts as jest.Mock).mockRejectedValue(
      new Error('Failed to fetch')
    );

    render(
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <PostList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/failed to load posts/i)
      ).toBeInTheDocument();
    });
  });

  test('renders empty state when no posts', async () => {
    (api.fetchPosts as jest.Mock).mockResolvedValue([]);

    render(
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <PostList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/no posts yet/i)).toBeInTheDocument();
    });
  });

  test('truncates long post body in excerpt', async () => {
    const longPost = {
      ...mockPosts[0],
      body: 'a'.repeat(200),
    };

    (api.fetchPosts as jest.Mock).mockResolvedValue([longPost]);

    render(
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <PostList />
      </BrowserRouter>
    );

    await waitFor(() => {
      const excerpt = screen.getByText(/a+\.\.\./);
      expect(excerpt.textContent?.length).toBeLessThan(160);
    });
  });

  test('post cards are clickable links', async () => {
    (api.fetchPosts as jest.Mock).mockResolvedValue(mockPosts);

    render(
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <PostList />
      </BrowserRouter>
    );

    await waitFor(() => {
      const postLink = screen.getByText('Test Post 1').closest('a');
      expect(postLink).toHaveAttribute('href', '/posts/1');
    });
  });
});

