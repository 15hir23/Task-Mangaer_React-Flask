from flask import Blueprint, request, jsonify, send_file
from app import db
from app.models import Task
from datetime import datetime
import json
import csv
import io

bp = Blueprint('tasks', __name__, url_prefix='/api/tasks')

@bp.route('', methods=['GET'])
def get_tasks():
    # Get query parameters
    status_filter = request.args.get('status')
    priority_filter = request.args.get('priority')
    category_filter = request.args.get('category')
    sort_by = request.args.get('sort', 'created_at')
    sort_order = request.args.get('order', 'desc')
    
    # Build query
    query = Task.query
    
    if status_filter:
        query = query.filter_by(status=status_filter)
    if priority_filter:
        query = query.filter_by(priority=priority_filter)
    if category_filter:
        query = query.filter_by(category=category_filter)
    
    # Sorting
    if sort_by == 'priority':
        priority_order = {'high': 1, 'medium': 2, 'low': 3}
        tasks = query.all()
        tasks.sort(key=lambda x: priority_order.get(x.priority, 4), 
                  reverse=(sort_order == 'desc'))
    elif sort_by == 'due_date':
        if sort_order == 'desc':
            tasks = query.order_by(Task.due_date.desc().nullslast()).all()
        else:
            tasks = query.order_by(Task.due_date.asc().nullslast()).all()
    else:
        order_col = getattr(Task, sort_by, Task.created_at)
        if sort_order == 'desc':
            tasks = query.order_by(order_col.desc()).all()
        else:
            tasks = query.order_by(order_col.asc()).all()
    
    return jsonify([task.to_dict() for task in tasks]), 200

@bp.route('/export', methods=['GET'])
def export_tasks():
    format_type = request.args.get('format', 'json')
    tasks = Task.query.all()
    
    if format_type == 'csv':
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(['ID', 'Title', 'Description', 'Status', 'Priority', 'Category', 
                        'Due Date', 'Created At', 'Comments Count'])
        
        for task in tasks:
            writer.writerow([
                task.id, task.title, task.description, task.status, task.priority,
                task.category, task.due_date, task.created_at, len(task.comments)
            ])
        
        output.seek(0)
        return send_file(
            io.BytesIO(output.getvalue().encode()),
            mimetype='text/csv',
            as_attachment=True,
            download_name='tasks_export.csv'
        )
    else:
        data = [task.to_dict() for task in tasks]
        return jsonify(data), 200

@bp.route('/<int:task_id>', methods=['GET'])
def get_task(task_id):
    task = Task.query.get_or_404(task_id)
    return jsonify(task.to_dict()), 200

@bp.route('', methods=['POST'])
def create_task():
    data = request.get_json()
    
    if not data or 'title' not in data:
        return jsonify({'error': 'Title is required'}), 400
    
    due_date = None
    if data.get('due_date'):
        try:
            due_date = datetime.fromisoformat(data['due_date'].replace('Z', '+00:00'))
        except:
            pass
    
    task = Task(
        title=data['title'],
        description=data.get('description', ''),
        status=data.get('status', 'pending'),
        priority=data.get('priority', 'medium'),
        category=data.get('category', 'general'),
        due_date=due_date
    )
    
    db.session.add(task)
    db.session.commit()
    
    return jsonify(task.to_dict()), 201

@bp.route('/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.get_json()
    
    if 'title' in data:
        task.title = data['title']
    if 'description' in data:
        task.description = data['description']
    if 'status' in data:
        task.status = data['status']
    if 'priority' in data:
        task.priority = data['priority']
    if 'category' in data:
        task.category = data['category']
    if 'due_date' in data:
        if data['due_date']:
            try:
                task.due_date = datetime.fromisoformat(data['due_date'].replace('Z', '+00:00'))
            except:
                pass
        else:
            task.due_date = None
    
    db.session.commit()
    return jsonify(task.to_dict()), 200

@bp.route('/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return '', 204
