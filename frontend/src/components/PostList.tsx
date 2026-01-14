import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts, Post } from '../services/api';
import './PostList.css';

const PostList: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await fetchPosts();
      setPosts(data);
      setError(null);
    } catch (err) {
      setError('Failed to load posts. Please try again later.');
      console.error('Error loading posts:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading posts...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (posts.length === 0) {
    return (
      <div className="empty-state">
        <h3>No posts yet</h3>
        <p>Check back later for new content!</p>
      </div>
    );
  }

  return (
    <div className="post-list">
      <h2 className="page-title">Blog Posts</h2>
      <div className="posts-grid">
        {posts.map((post) => (
          <Link
            key={post.id}
            to={`/posts/${post.id}`}
            className="post-card"
          >
            <h3 className="post-title">{post.title}</h3>
            <p className="post-excerpt">
              {post.body.substring(0, 150)}
              {post.body.length > 150 ? '...' : ''}
            </p>
            <div className="post-meta">
              <span className="post-date">
                {new Date(post.created_at).toLocaleDateString()}
              </span>
              {post.comments_count !== undefined && (
                <span className="post-comments">
                  {post.comments_count}{' '}
                  {post.comments_count === 1 ? 'comment' : 'comments'}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PostList;

