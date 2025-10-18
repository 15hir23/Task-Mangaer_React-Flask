import json
import pytest
from app.models import Comment

def test_create_comment(client, sample_task):
    response = client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({'content': 'Test comment', 'author': 'John Doe'}),
        content_type='application/json'
    )
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['content'] == 'Test comment'
    assert data['author'] == 'John Doe'

def test_create_comment_without_content(client, sample_task):
    response = client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({}),
        content_type='application/json'
    )
    assert response.status_code == 400

def test_create_comment_empty_content(client, sample_task):
    response = client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({'content': '   '}),
        content_type='application/json'
    )
    assert response.status_code == 400

def test_get_comments(client, sample_task):
    client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({'content': 'Comment 1'}),
        content_type='application/json'
    )
    client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({'content': 'Comment 2'}),
        content_type='application/json'
    )
    
    response = client.get(f'/api/tasks/{sample_task}/comments')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data) == 2

def test_update_comment(client, sample_task):
    create_response = client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({'content': 'Original comment'}),
        content_type='application/json'
    )
    comment_id = json.loads(create_response.data)['id']
    
    update_response = client.put(
        f'/api/tasks/{sample_task}/comments/{comment_id}',
        data=json.dumps({'content': 'Updated comment'}),
        content_type='application/json'
    )
    assert update_response.status_code == 200
    data = json.loads(update_response.data)
    assert data['content'] == 'Updated comment'

def test_delete_comment(client, sample_task):
    create_response = client.post(
        f'/api/tasks/{sample_task}/comments',
        data=json.dumps({'content': 'To be deleted'}),
        content_type='application/json'
    )
    comment_id = json.loads(create_response.data)['id']
    
    delete_response = client.delete(f'/api/tasks/{sample_task}/comments/{comment_id}')
    assert delete_response.status_code == 204
    
    get_response = client.get(f'/api/tasks/{sample_task}/comments')
    data = json.loads(get_response.data)
    assert len(data) == 0

def test_comment_for_nonexistent_task(client):
    response = client.post(
        '/api/tasks/9999/comments',
        data=json.dumps({'content': 'Test'}),
        content_type='application/json'
    )
    assert response.status_code == 404
