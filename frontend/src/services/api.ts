/**
 * API service for communicating with the Django backend.
 */
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Post {
  id: number;
  title: string;
  body: string;
  created_at: string;
  updated_at?: string;
  comments?: Comment[];
  comments_count?: number;
}

export interface Comment {
  id: number;
  post: number;
  author: string;
  text: string;
  created_at: string;
  flagged: boolean;
}

export interface CreateCommentData {
  author: string;
  text: string;
}

/**
 * Fetch all posts
 */
export const fetchPosts = async (): Promise<Post[]> => {
  const response = await api.get('/posts/');
  return response.data;
};

/**
 * Fetch a single post with comments
 */
export const fetchPost = async (id: number): Promise<Post> => {
  const response = await api.get(`/posts/${id}/`);
  return response.data;
};

/**
 * Add a comment to a post
 */
export const addComment = async (
  postId: number,
  data: CreateCommentData
): Promise<Comment> => {
  const response = await api.post(`/posts/${postId}/add_comment/`, data);
  return response.data;
};

/**
 * Fetch all comments (with optional filtering)
 */
export const fetchComments = async (params?: {
  flagged?: boolean;
  post?: number;
}): Promise<Comment[]> => {
  const response = await api.get('/comments/', { params });
  return response.data;
};

export default api;

