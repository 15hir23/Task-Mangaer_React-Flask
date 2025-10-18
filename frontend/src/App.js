import React, { useState, useEffect } from 'react';
import './App.css';
import TaskCard from './components/TaskCard';
import { taskAPI } from './services/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    category: 'general',
    due_date: ''
  });

  useEffect(() => {
    loadTasks();
  }, [sortBy, sortOrder]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        sort: sortBy,
        order: sortOrder
      });
      const response = await taskAPI.getAll(`?${params}`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
      alert('Failed to load tasks. Make sure backend is running on http://localhost:5000');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      await taskAPI.create(newTask);
      setNewTask({ 
        title: '', 
        description: '', 
        status: 'pending',
        priority: 'medium',
        category: 'general',
        due_date: ''
      });
      setShowAddForm(false);
      loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Failed to create task');
    }
  };

  const handleExport = async (format) => {
    try {
      if (format === 'json') {
        const response = await taskAPI.export('json');
        const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tasks_export.json';
        a.click();
      } else if (format === 'csv') {
        window.open('http://localhost:5000/api/tasks/export?format=csv', '_blank');
      }
    } catch (error) {
      console.error('Error exporting:', error);
      alert('Failed to export tasks');
    }
  };

  // Filter and search logic
  const filteredTasks = tasks.filter(task => {
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
  });

  // Statistics
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    highPriority: tasks.filter(t => t.priority === 'high').length,
    overdue: tasks.filter(t => t.due_date && new Date(t.due_date) < new Date()).length
  };

  return (
    <div className="app">
      <div className="header">
        <h1>📝 Task Manager Pro</h1>
        <p>Organize your tasks with comments, priorities, and deadlines</p>
      </div>

      <div className="container">
        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card in-progress">
            <div className="stat-icon">🔄</div>
            <div className="stat-value">{stats.inProgress}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card completed">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card high-priority">
            <div className="stat-icon">⭐</div>
            <div className="stat-value">{stats.highPriority}</div>
            <div className="stat-label">High Priority</div>
          </div>
          <div className="stat-card overdue">
            <div className="stat-icon">⚠️</div>
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Overdue</div>
          </div>
        </div>

        {/* Controls */}
        <div className="controls-bar">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? '❌ Cancel' : '➕ Add New Task'}
          </button>

          <div className="filter-group">
            <input
              type="text"
              placeholder="🔍 Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <select 
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Priorities</option>
              <option value="high">⭐ High</option>
              <option value="medium">🔸 Medium</option>
              <option value="low">🔹 Low</option>
            </select>
            <select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Categories</option>
              <option value="work">💼 Work</option>
              <option value="personal">👤 Personal</option>
              <option value="urgent">🔥 Urgent</option>
              <option value="general">📋 General</option>
            </select>
          </div>

          <div className="sort-group">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="created_at">Sort by Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="due_date">Sort by Due Date</option>
              <option value="title">Sort by Title</option>
            </select>
            <button 
              className="btn btn-icon"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            >
              {sortOrder === 'asc' ? '⬆️' : '⬇️'}
            </button>
          </div>

          <div className="export-group">
            <button className="btn btn-success" onClick={() => handleExport('json')}>
              💾 Export JSON
            </button>
            <button className="btn btn-success" onClick={() => handleExport('csv')}>
              📊 Export CSV
            </button>
          </div>
        </div>

        {/* Add Task Form */}
        {showAddForm && (
          <form className="add-task-form" onSubmit={handleCreateTask}>
            <h2 style={{ marginBottom: '1.5rem', color: '#cbd5e1' }}>Create New Task</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  placeholder="Enter task title..."
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Due Date 📅</label>
                <input
                  type="date"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Enter task description..."
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select
                  value={newTask.status}
                  onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Priority ⭐</label>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                >
                  <option value="high">⭐ High</option>
                  <option value="medium">🔸 Medium</option>
                  <option value="low">🔹 Low</option>
                </select>
              </div>

              <div className="form-group">
                <label>Category 🏷️</label>
                <select
                  value={newTask.category}
                  onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                >
                  <option value="general">📋 General</option>
                  <option value="work">💼 Work</option>
                  <option value="personal">👤 Personal</option>
                  <option value="urgent">🔥 Urgent</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-success">
              ✅ Create Task
            </button>
          </form>
        )}

        {/* Tasks Display */}
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <div>Loading tasks...</div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              {searchQuery || filterStatus !== 'all' ? '🔍' : '📋'}
            </div>
            <h2>{searchQuery || filterStatus !== 'all' ? 'No matching tasks' : 'No tasks yet'}</h2>
            <p>
              {searchQuery || filterStatus !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Create your first task to get started!'}
            </p>
          </div>
        ) : (
          <>
            <div className="results-info">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </div>
            <div className="tasks-grid">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdate={loadTasks}
                  onDelete={loadTasks}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;