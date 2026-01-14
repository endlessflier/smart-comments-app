import React, { useState } from 'react';
import { addComment, CreateCommentData } from '../services/api';
import './CommentForm.css';

interface CommentFormProps {
  postId: number;
  onCommentAdded: () => void;
}

const CommentForm: React.FC<CommentFormProps> = ({ postId, onCommentAdded }) => {
  const [formData, setFormData] = useState<CreateCommentData>({
    author: '',
    text: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.author.trim() || !formData.text.trim()) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const newComment = await addComment(postId, formData);
      
      setSuccess(true);
      setFormData({ author: '', text: '' });
      
      // Show success message briefly
      setTimeout(() => setSuccess(false), 3000);
      
      // Notify parent component
      onCommentAdded();
      
      // Show warning if comment was flagged
      if (newComment.flagged) {
        alert(
          'Your comment has been submitted but is flagged for moderator review. ' +
          'It may contain content that requires approval before being publicly visible.'
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Failed to submit comment. Please try again.'
      );
      console.error('Error submitting comment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <h3 className="form-title">Add a Comment</h3>
      
      {error && <div className="form-error">{error}</div>}
      {success && (
        <div className="form-success">
          Comment submitted successfully!
        </div>
      )}

      <div className="form-group">
        <label htmlFor="author" className="form-label">
          Your Name
        </label>
        <input
          type="text"
          id="author"
          name="author"
          className="form-input"
          value={formData.author}
          onChange={handleChange}
          placeholder="Enter your name"
          disabled={loading}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="text" className="form-label">
          Comment
        </label>
        <textarea
          id="text"
          name="text"
          className="form-textarea"
          rows={4}
          value={formData.text}
          onChange={handleChange}
          placeholder="Write your comment here..."
          disabled={loading}
          required
        />
      </div>

      <button
        type="submit"
        className="form-submit"
        disabled={loading}
      >
        {loading ? 'Submitting...' : 'Submit Comment'}
      </button>
    </form>
  );
};

export default CommentForm;

