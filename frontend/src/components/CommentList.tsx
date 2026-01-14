import React from 'react';
import { Comment } from '../services/api';
import './CommentList.css';

interface CommentListProps {
  comments: Comment[];
}

const CommentList: React.FC<CommentListProps> = ({ comments }) => {
  return (
    <div className="comment-list">
      {comments.map((comment) => (
        <div
          key={comment.id}
          className={`comment ${comment.flagged ? 'comment-flagged' : ''}`}
        >
          {comment.flagged && (
            <div className="flagged-badge">
              ⚠️ Flagged for review
            </div>
          )}
          <div className="comment-header">
            <span className="comment-author">{comment.author}</span>
            <span className="comment-date">
              {new Date(comment.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
          <div className="comment-text">{comment.text}</div>
        </div>
      ))}
    </div>
  );
};

export default CommentList;

