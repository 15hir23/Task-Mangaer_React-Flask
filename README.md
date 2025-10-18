# Task Management System with Comments

## Project Overview
A full-stack task management application built with Flask (Python) and React. Features include:
- Complete CRUD operations for tasks
- Complete CRUD operations for comments
- Real-time updates
- Clean, modern UI with animations
- SQLite database for persistence
- Comprehensive automated tests

## Architecture Decisions

### Backend (Flask + SQLAlchemy)
- **Database**: SQLite for simplicity and zero-configuration setup
- **ORM**: SQLAlchemy for clean database interactions
- **Structure**: Modular design with separate routes and models
- **Testing**: pytest with fixtures for isolation

### Frontend (React)
- **State Management**: React hooks (useState, useEffect)
- **API Communication**: Axios for HTTP requests
- **Styling**: Custom CSS with animations and modern design
- **Component Structure**: Modular, reusable components

### Key Design Choices
1. **RESTful API Design**: Proper HTTP methods and status codes
2. **Cascading Deletes**: Comments are automatically deleted when tasks are deleted
3. **Input Validation**: Both client and server-side validation
4. **Error Handling**: Graceful error handling with user feedback
5. **Responsive Design**: Mobile-friendly interface

## Features Implemented

### Task 1: Comment APIs ✅
- POST /api/tasks/<task_id>/comments - Create comment
- GET /api/tasks/<task_id>/comments - List all comments
- PUT /api/tasks/<task_id>/comments/<comment_id> - Update comment
- DELETE /api/tasks/<task_id>/comments/<comment_id> - Delete comment
- Automated tests with pytest

### Task 2: Frontend Interface ✅
- Add, edit, delete tasks
- Add, edit, delete comments
- Status management (pending, in-progress, completed)
- Comment author tracking
- Timestamps for all entities
- Smooth animations and transitions

### Bonus Features Added 🎁
- Author field for comments
- Comment count on task cards
- Inline editing for tasks and comments
- Confirmation dialogs for destructive actions
- Empty states and loading indicators
- Responsive design
- Modern dark theme UI
- Real-time comment toggling

## Setup Instructions

### Backend Setup
`+"powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
`"+

### Frontend Setup
`+"powershell
cd frontend
npm install
npm start
`"+

### Run Tests
`+"powershell
cd backend
.\venv\Scripts\Activate.ps1
pytest tests/ -v
`"+

## API Documentation

### Tasks
- GET /api/tasks - Get all tasks
- POST /api/tasks - Create task
- GET /api/tasks/<id> - Get specific task
- PUT /api/tasks/<id> - Update task
- DELETE /api/tasks/<id> - Delete task

### Comments
- GET /api/tasks/<task_id>/comments - Get comments for task
- POST /api/tasks/<task_id>/comments - Add comment to task
- PUT /api/tasks/<task_id>/comments/<id> - Update comment
- DELETE /api/tasks/<task_id>/comments/<id> - Delete comment

## Testing Strategy
- Unit tests for all CRUD operations
- Edge case testing (empty content, non-existent IDs)
- HTTP status code validation
- Data integrity tests

## Trade-offs & Technical Debt
1. **SQLite vs PostgreSQL**: Used SQLite for simplicity; would use PostgreSQL in production
2. **No Authentication**: Would add user authentication in production
3. **Frontend State**: Using component state; would use Context API or Redux for larger apps
4. **Error Messages**: Basic error handling; would add more detailed error messages
5. **Pagination**: Not implemented; would add for large datasets

## Future Improvements
- User authentication and authorization
- Task assignment and collaboration
- Due dates and reminders
- File attachments
- Search and filtering
- Task categories/tags
- Email notifications
- Activity history

## Time Spent
- Backend API + Tests: ~2 hours
- Frontend Implementation: ~2 hours
- Styling & Polish: ~1 hour
- Documentation: ~30 minutes

## Assumptions Made
1. Single-user application (no auth required)
2. Tasks and comments don't need soft deletes
3. SQLite is acceptable for the demo
4. No need for real-time websocket updates
5. Browser localStorage not needed (server is source of truth)
