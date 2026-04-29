import React, { useState } from 'react';
import client from '../api/client';
import { Send, User } from 'lucide-react';
import './CommentThread.css';

export const CommentThread = ({ ticketId, initialComments = [] }) => {
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setIsSubmitting(true);
    try {
      const res = await client.post(`/tickets/${ticketId}/comments`, { content: newComment });
      setComments([...comments, res.data]);
      setNewComment('');
    } catch (err) {
      console.error("Failed to post comment", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="comments-section">
      <h3 className="comments-title">Discussion Thread ({comments.length})</h3>
      
      <div className="comments-list">
        {comments.length === 0 ? (
          <div className="no-comments">No comments yet. Start the discussion!</div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div className="comment-avatar">
                <User size={16} />
              </div>
              <div className="comment-content">
                <div className="comment-header">
                  <span className="comment-author">User #{comment.author_id}</span>
                  <span className="comment-time">{new Date(comment.created_at).toLocaleString()}</span>
                </div>
                <div className="comment-text">{comment.content}</div>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="comment-input-area">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment or update..."
          rows={3}
          disabled={isSubmitting}
        />
        <button type="submit" className="send-comment-btn" disabled={isSubmitting || !newComment.trim()}>
          <Send size={16} /> {isSubmitting ? 'Posting...' : 'Post Comment'}
        </button>
      </form>
    </div>
  );
};
