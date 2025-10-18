from flask import Blueprint, request, jsonify
from app import db
from app.models import Comment, Task

bp = Blueprint('comments', __name__, url_prefix='/api/tasks')

@bp.route('/<int:task_id>/comments', methods=['GET'])
def get_comments(task_id):
    task = Task.query.get_or_404(task_id)
    comments = Comment.query.filter_by(task_id=task_id).order_by(Comment.created_at.desc()).all()
    return jsonify([comment.to_dict() for comment in comments]), 200

@bp.route('/<int:task_id>/comments', methods=['POST'])
def create_comment(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.get_json()
    
    if not data or 'content' not in data:
        return jsonify({'error': 'Content is required'}), 400
    
    if not data['content'].strip():
        return jsonify({'error': 'Content cannot be empty'}), 400
    
    comment = Comment(
        content=data['content'],
        task_id=task_id,
        author=data.get('author', 'Anonymous'),
        likes=0
    )
    
    db.session.add(comment)
    db.session.commit()
    
    return jsonify(comment.to_dict()), 201

@bp.route('/<int:task_id>/comments/<int:comment_id>', methods=['PUT'])
def update_comment(task_id, comment_id):
    task = Task.query.get_or_404(task_id)
    comment = Comment.query.filter_by(id=comment_id, task_id=task_id).first_or_404()
    data = request.get_json()
    
    if 'content' in data:
        if not data['content'].strip():
            return jsonify({'error': 'Content cannot be empty'}), 400
        comment.content = data['content']
    
    if 'author' in data:
        comment.author = data['author']
    
    db.session.commit()
    return jsonify(comment.to_dict()), 200

@bp.route('/<int:task_id>/comments/<int:comment_id>/like', methods=['POST'])
def like_comment(task_id, comment_id):
    task = Task.query.get_or_404(task_id)
    comment = Comment.query.filter_by(id=comment_id, task_id=task_id).first_or_404()
    
    comment.likes += 1
    db.session.commit()
    
    return jsonify(comment.to_dict()), 200

@bp.route('/<int:task_id>/comments/<int:comment_id>', methods=['DELETE'])
def delete_comment(task_id, comment_id):
    task = Task.query.get_or_404(task_id)
    comment = Comment.query.filter_by(id=comment_id, task_id=task_id).first_or_404()
    
    db.session.delete(comment)
    db.session.commit()
    
    return '', 204
