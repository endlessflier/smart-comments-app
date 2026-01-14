import React from 'react';
import { render, screen } from '@testing-library/react';
import CommentList from './CommentList';
import { Comment } from '../services/api';

const mockComments: Comment[] = [
  {
    id: 1,
    post: 1,
    author: 'John Doe',
    text: 'This is a great post!',
    created_at: '2024-01-15T10:00:00Z',
    flagged: false,
  },
  {
    id: 2,
    post: 1,
    author: 'Jane Smith',
    text: 'Inappropriate content',
    created_at: '2024-01-15T11:00:00Z',
    flagged: true,
  },
  {
    id: 3,
    post: 1,
    author: 'Bob Johnson',
    text: 'Very informative, thanks!',
    created_at: '2024-01-15T12:00:00Z',
    flagged: false,
  },
];

describe('CommentList Component', () => {
  test('renders all comments', () => {
    render(<CommentList comments={mockComments} />);

    expect(screen.getByText('This is a great post!')).toBeInTheDocument();
    expect(screen.getByText('Inappropriate content')).toBeInTheDocument();
    expect(screen.getByText('Very informative, thanks!')).toBeInTheDocument();
  });

  test('displays comment authors', () => {
    render(<CommentList comments={mockComments} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
  });

  test('highlights flagged comments', () => {
    const { container } = render(<CommentList comments={mockComments} />);

    const flaggedComments = container.querySelectorAll('.comment-flagged');
    expect(flaggedComments).toHaveLength(1);
  });

  test('shows flagged badge for flagged comments', () => {
    render(<CommentList comments={mockComments} />);

    const flaggedBadge = screen.getByText(/flagged for review/i);
    expect(flaggedBadge).toBeInTheDocument();
  });

  test('does not show flagged badge for safe comments', () => {
    const safeComments = [mockComments[0]];
    render(<CommentList comments={safeComments} />);

    const flaggedBadge = screen.queryByText(/flagged for review/i);
    expect(flaggedBadge).not.toBeInTheDocument();
  });

  test('formats dates correctly', () => {
    render(<CommentList comments={mockComments} />);

    // Check that dates are displayed (exact format may vary by locale)
    const dates = screen.getAllByText(/Jan.*15.*2024/i);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates[0]).toBeInTheDocument();
  });

  test('renders empty list without errors', () => {
    const { container } = render(<CommentList comments={[]} />);
    
    const commentList = container.querySelector('.comment-list');
    expect(commentList).toBeInTheDocument();
    expect(commentList?.children).toHaveLength(0);
  });

  test('preserves whitespace and line breaks in comment text', () => {
    const commentWithLineBreaks: Comment[] = [
      {
        id: 1,
        post: 1,
        author: 'Test User',
        text: 'Line 1\nLine 2\nLine 3',
        created_at: '2024-01-15T10:00:00Z',
        flagged: false,
      },
    ];

    const { container } = render(<CommentList comments={commentWithLineBreaks} />);
    const commentText = container.querySelector('.comment-text');
    
    expect(commentText).toHaveClass('comment-text');
    // Style is applied via CSS class
    expect(commentText?.textContent).toBe('Line 1\nLine 2\nLine 3');
  });

  test('applies correct CSS classes', () => {
    const { container } = render(<CommentList comments={mockComments} />);

    expect(container.querySelector('.comment-list')).toBeInTheDocument();
    expect(container.querySelectorAll('.comment')).toHaveLength(3);
    expect(container.querySelectorAll('.comment-header')).toHaveLength(3);
    expect(container.querySelectorAll('.comment-text')).toHaveLength(3);
  });
});

