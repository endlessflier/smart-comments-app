import axios from 'axios';
import { fetchPosts, fetchPost, addComment, fetchComments } from './api';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Get the mocked axios instance that api.ts uses
const mockAxiosInstance = (axios.create as jest.Mock)();

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset the mock implementation for each test
    mockAxiosInstance.get.mockReset();
    mockAxiosInstance.post.mockReset();
  });

  describe('fetchPosts', () => {
    test('fetches posts successfully', async () => {
      const mockPosts = [
        { id: 1, title: 'Post 1', body: 'Body 1', created_at: '2024-01-15' },
        { id: 2, title: 'Post 2', body: 'Body 2', created_at: '2024-01-16' },
      ];

      mockAxiosInstance.get.mockResolvedValue({ data: mockPosts });

      const posts = await fetchPosts();

      expect(posts).toEqual(mockPosts);
    });

    test('handles fetch posts error', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Network error'));

      await expect(fetchPosts()).rejects.toThrow('Network error');
    });
  });

  describe('fetchPost', () => {
    test('fetches single post with comments', async () => {
      const mockPost = {
        id: 1,
        title: 'Post 1',
        body: 'Body 1',
        created_at: '2024-01-15',
        comments: [
          { id: 1, author: 'John', text: 'Comment 1', flagged: false },
        ],
      };

      mockAxiosInstance.get.mockResolvedValue({ data: mockPost });

      const post = await fetchPost(1);

      expect(post).toEqual(mockPost);
    });

    test('handles fetch post error', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Post not found'));

      await expect(fetchPost(999)).rejects.toThrow('Post not found');
    });
  });

  describe('addComment', () => {
    test('adds comment successfully', async () => {
      const mockComment = {
        id: 1,
        post: 1,
        author: 'John Doe',
        text: 'Great post!',
        created_at: '2024-01-15T10:00:00Z',
        flagged: false,
      };

      const commentData = {
        author: 'John Doe',
        text: 'Great post!',
      };

      mockAxiosInstance.post.mockResolvedValue({ data: mockComment });

      const comment = await addComment(1, commentData);

      expect(comment).toEqual(mockComment);
    });

    test('returns flagged comment when inappropriate', async () => {
      const mockFlaggedComment = {
        id: 1,
        post: 1,
        author: 'Bad User',
        text: 'Bad content',
        created_at: '2024-01-15T10:00:00Z',
        flagged: true,
      };

      mockAxiosInstance.post.mockResolvedValue({ data: mockFlaggedComment });

      const comment = await addComment(1, {
        author: 'Bad User',
        text: 'Bad content',
      });

      expect(comment.flagged).toBe(true);
    });

    test('handles add comment error', async () => {
      mockAxiosInstance.post.mockRejectedValue(new Error('Validation error'));

      await expect(
        addComment(1, { author: '', text: '' })
      ).rejects.toThrow('Validation error');
    });
  });

  describe('fetchComments', () => {
    test('fetches all comments', async () => {
      const mockComments = [
        { id: 1, author: 'John', text: 'Comment 1', flagged: false },
        { id: 2, author: 'Jane', text: 'Comment 2', flagged: true },
      ];

      mockAxiosInstance.get.mockResolvedValue({ data: mockComments });

      const comments = await fetchComments();

      expect(comments).toEqual(mockComments);
    });

    test('fetches filtered comments by flagged status', async () => {
      const mockFlaggedComments = [
        { id: 2, author: 'Jane', text: 'Comment 2', flagged: true },
      ];

      mockAxiosInstance.get.mockResolvedValue({ data: mockFlaggedComments });

      const comments = await fetchComments({ flagged: true });

      expect(comments).toEqual(mockFlaggedComments);
    });

    test('fetches comments filtered by post', async () => {
      const mockPostComments = [
        { id: 1, post: 1, author: 'John', text: 'Comment 1', flagged: false },
      ];

      mockAxiosInstance.get.mockResolvedValue({ data: mockPostComments });

      const comments = await fetchComments({ post: 1 });

      expect(comments).toEqual(mockPostComments);
    });

    test('handles fetch comments error', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Network error'));

      await expect(fetchComments()).rejects.toThrow('Network error');
    });
  });
});

