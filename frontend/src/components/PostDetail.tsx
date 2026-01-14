import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPost, Post } from '../services/api';
import CommentList from './CommentList';
import CommentForm from './CommentForm';
import './PostDetail.css';

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadPost(parseInt(id));
    }
  }, [id]);

  const loadPost = async (postId: number) => {
    try {
      setLoading(true);
      const data = await fetchPost(postId);
      setPost(data);
      setError(null);
    } catch (err) {
      setError('Failed to load post. Please try again later.');
      console.error('Error loading post:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentAdded = () => {
    if (id) {
      loadPost(parseInt(id));
    }
  };

  if (loading) {
    return <div className="loading">Loading post...</div>;
  }

  if (error || !post) {
    return (
      <div>
        <div className="error-message">
          {error || 'Post not found'}
        </div>
        <Link to="/" className="back-link">
          ← Back to posts
        </Link>
      </div>
    );
  }

  return (
    <div className="post-detail">
      <Link to="/" className="back-link">
        ← Back to posts
      </Link>

      <article className="post-content">
        <h1 className="post-detail-title">{post.title}</h1>
        <div className="post-detail-meta">
          {new Date(post.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>
        <div className="post-detail-body">{post.body}</div>
      </article>

      <section className="comments-section">
        <h2 className="section-title">
          Comments {post.comments && `(${post.comments.length})`}
        </h2>

        <CommentForm
          postId={post.id}
          onCommentAdded={handleCommentAdded}
        />

        {post.comments && post.comments.length > 0 ? (
          <CommentList comments={post.comments} />
        ) : (
          <div className="empty-state">
            <p>No comments yet. Be the first to comment!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default PostDetail;

