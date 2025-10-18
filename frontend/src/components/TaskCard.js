import React, { useState } from 'react';
import { taskAPI, commentAPI } from '../services/api';

function TaskCard({ task, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    category: task.category,
    due_date: task.due_date ? task.due_date.split('T')[0] : ''
  });
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState({ content: '', author: '' });
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentData, setEditCommentData] = useState({ content: '', author: '' });

  const loadComments = async () => {
    try {
      const response = await commentAPI.getAll(task.id);
      setComments(response.data);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const handleToggleComments = () => {
    if (!showComments) {
      loadComments();
    }
    setShowComments(!showComments);
  };

  const handleUpdate = async () => {
    try {
      await taskAPI.update(task.id, editData);
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.delete(task.id);
        onDelete();
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.content.trim()) return;

    try {
      await commentAPI.create(task.id, {
        content: newComment.content,
        author: newComment.author || 'Anonymous'
      });
      setNewComment({ content: '', author: '' });
      loadComments();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      await commentAPI.like(task.id, commentId);
      loadComments();
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await commentAPI.delete(task.id, commentId);
        loadComments();
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  const handleEditComment = (comment) => {
    setEditingComment(comment.id);
    setEditCommentData({ content: comment.content, author: comment.author });
  };

  const handleUpdateComment = async (commentId) => {
    try {
      await commentAPI.update(task.id, commentId, editCommentData);
      setEditingComment(null);
      loadComments();
    } catch (error) {
      console.error('Error updating comment:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'high': return '⭐';
      case 'medium': return '🔸';
      case 'low': return '🔹';
      default: return '🔸';
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'work': return '💼';
      case 'personal': return '👤';
      case 'urgent': return '🔥';
      case 'general': return '📋';
      default: return '📋';
    }
  };

  if (isEditing) {
    return (
      <div className="task-card edit-form">
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            value={editData.title}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={editData.description}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Status</label>
            <select
              value={editData.status}
              onChange={(e) => setEditData({ ...editData, status: e.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select
              value={editData.priority}
              onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
            >
              <option value="high">⭐ High</option>
              <option value="medium">🔸 Medium</option>
              <option value="low">🔹 Low</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Category</label>
            <select
              value={editData.category}
              onChange={(e) => setEditData({ ...editData, category: e.target.value })}
            >
              <option value="general">📋 General</option>
              <option value="work">💼 Work</option>
              <option value="personal">👤 Personal</option>
              <option value="urgent">🔥 Urgent</option>
            </select>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={editData.due_date}
              onChange={(e) => setEditData({ ...editData, due_date: e.target.value })}
            />
          </div>
        </div>
        <div className="task-actions">
          <button className="btn btn-success" onClick={handleUpdate}>
            Save
          </button>
          <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`task-card ${isOverdue ? 'overdue' : ''}`}>
      <div className="task-header">
        <div>
          <h3 className="task-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`task-status ${task.status}`}>{task.status}</span>
            <span className={`task-priority ${task.priority}`}>
              {getPriorityIcon(task.priority)} {task.priority}
            </span>
            <span className={`task-category ${task.category}`}>
              {getCategoryIcon(task.category)} {task.category}
            </span>
          </div>
        </div>
      </div>
      
      <p className="task-description">{task.description}</p>
      
      <div className="task-meta">
        <span>📅 Created: {formatDate(task.created_at)}</span>
        {task.due_date && (
          <span className={isOverdue ? 'overdue-text' : ''}>
            ⏰ Due: {formatDate(task.due_date)}
          </span>
        )}
        <span>💬 {task.comments_count} comments</span>
      </div>
      
      <div className="task-actions">
        <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
          ✏️ Edit
        </button>
        <button className="btn btn-danger" onClick={handleDelete}>
          🗑️ Delete
        </button>
        <button className="btn btn-secondary" onClick={handleToggleComments}>
          {showComments ? '🔼 Hide Comments' : '🔽 Show Comments'}
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          <div className="comments-header">
            <h3>💬 Comments</h3>
          </div>
          
          <form className="comment-form" onSubmit={handleAddComment}>
            <div className="comment-input-group">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={newComment.author}
                onChange={(e) => setNewComment({ ...newComment, author: e.target.value })}
              />
            </div>
            <div className="comment-input-group">
              <textarea
                placeholder="Write a comment..."
                value={newComment.content}
                onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                required
              />
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </form>

          <div className="comments-list">
            {comments.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b' }}>No comments yet</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="comment-item">
                  {editingComment === comment.id ? (
                    <div>
                      <input
                        type="text"
                        value={editCommentData.author}
                        onChange={(e) => setEditCommentData({ ...editCommentData, author: e.target.value })}
                        style={{ marginBottom: '0.5rem', width: '100%' }}
                      />
                      <textarea
                        value={editCommentData.content}
                        onChange={(e) => setEditCommentData({ ...editCommentData, content: e.target.value })}
                        style={{ marginBottom: '0.5rem', width: '100%', minHeight: '60px' }}
                      />
                      <div className="comment-actions">
                        <button className="btn btn-success" onClick={() => handleUpdateComment(comment.id)}>
                          Save
                        </button>
                        <button className="btn btn-secondary" onClick={() => setEditingComment(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="comment-header-row">
                        <div className="comment-author">{comment.author}</div>
                        <button 
                          className="btn-like" 
                          onClick={() => handleLikeComment(comment.id)}
                          title="Like this comment"
                        >
                          👍 {comment.likes}
                        </button>
                      </div>
                      <div className="comment-content">{comment.content}</div>
                      <div className="comment-time">{formatDateTime(comment.created_at)}</div>
                      <div className="comment-actions">
                        <button className="btn btn-primary" onClick={() => handleEditComment(comment)}>
                          Edit
                        </button>
                        <button className="btn btn-danger" onClick={() => handleDeleteComment(comment.id)}>
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskCard;