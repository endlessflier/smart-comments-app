import React, { useEffect, useState } from 'react';
import { fetchComments, Comment } from '../services/api';
import './ModeratorView.css';

const ModeratorView: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [filter, setFilter] = useState<'all' | 'flagged' | 'safe'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadComments();
  }, [filter]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const params = filter === 'all' ? {} : { flagged: filter === 'flagged' };
      const data = await fetchComments(params);
      setComments(data);
      setError(null);
    } catch (err) {
      setError('Failed to load comments. Please try again later.');
      console.error('Error loading comments:', err);
    } finally {
      setLoading(false);
    }
  };

  const flaggedCount = comments.filter((c) => c.flagged).length;
  const safeCount = comments.filter((c) => !c.flagged).length;

  return (
    <div className="moderator-view">
      <div className="moderator-header">
        <h2 className="page-title">Moderator Dashboard</h2>
        <p className="page-subtitle">
          Review and manage comments flagged by the AI moderation system
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{comments.length}</div>
          <div className="stat-label">Total Comments</div>
        </div>
        <div className="stat-card stat-flagged">
          <div className="stat-value">{flaggedCount}</div>
          <div className="stat-label">Flagged for Review</div>
        </div>
        <div className="stat-card stat-safe">
          <div className="stat-value">{safeCount}</div>
          <div className="stat-label">Safe Comments</div>
        </div>
      </div>

      <div className="filter-bar">
        <button
          className={`filter-button ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Comments
        </button>
        <button
          className={`filter-button ${filter === 'flagged' ? 'active' : ''}`}
          onClick={() => setFilter('flagged')}
        >
          Flagged Only
        </button>
        <button
          className={`filter-button ${filter === 'safe' ? 'active' : ''}`}
          onClick={() => setFilter('safe')}
        >
          Safe Only
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading comments...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : comments.length === 0 ? (
        <div className="empty-state">
          <h3>No comments found</h3>
          <p>
            {filter === 'flagged'
              ? 'No comments are flagged for review.'
              : filter === 'safe'
              ? 'No safe comments found.'
              : 'No comments available.'}
          </p>
        </div>
      ) : (
        <div className="moderator-comments">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className={`moderator-comment ${
                comment.flagged ? 'moderator-comment-flagged' : ''
              }`}
            >
              <div className="moderator-comment-header">
                <div className="moderator-comment-info">
                  <span className="moderator-comment-author">
                    {comment.author}
                  </span>
                  <span className="moderator-comment-id">
                    Comment #{comment.id}
                  </span>
                </div>
                <div className="moderator-comment-status">
                  {comment.flagged ? (
                    <span className="status-badge status-flagged">
                      ⚠️ Flagged
                    </span>
                  ) : (
                    <span className="status-badge status-safe">
                      ✓ Safe
                    </span>
                  )}
                </div>
              </div>

              <div className="moderator-comment-text">
                {comment.text}
              </div>

              <div className="moderator-comment-footer">
                <span className="moderator-comment-date">
                  {new Date(comment.created_at).toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <span className="moderator-comment-post">
                  Post ID: {comment.post}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModeratorView;

