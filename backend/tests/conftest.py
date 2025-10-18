import pytest
from app import create_app, db
from app.models import Task, Comment

@pytest.fixture
def app():
    app = create_app()
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def sample_task(app):
    with app.app_context():
        task = Task(title='Test Task', description='Test Description')
        db.session.add(task)
        db.session.commit()
        return task.id
