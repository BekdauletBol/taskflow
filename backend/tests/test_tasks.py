def test_list_tasks(client, auth_headers, test_task):
    response = client.get("/api/v1/tasks/", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["title"] == "Test Task"


def test_list_tasks_empty(client, auth_headers):
    response = client.get("/api/v1/tasks/", headers=auth_headers)
    assert response.status_code == 200
    assert response.json() == []


def test_list_tasks_filter_status(client, auth_headers, test_task):
    response = client.get("/api/v1/tasks/?status=todo", headers=auth_headers)
    assert response.status_code == 200
    assert len(response.json()) == 1

    response = client.get("/api/v1/tasks/?status=done", headers=auth_headers)
    assert response.status_code == 200
    assert len(response.json()) == 0


def test_list_tasks_filter_project(client, auth_headers, test_task, test_project):
    response = client.get(f"/api/v1/tasks/?project_id={test_project.id}", headers=auth_headers)
    assert response.status_code == 200
    assert len(response.json()) == 1

    from uuid import uuid4
    response = client.get(f"/api/v1/tasks/?project_id={uuid4()}", headers=auth_headers)
    assert response.status_code == 200
    assert len(response.json()) == 0


def test_create_task(client, auth_headers, test_project):
    response = client.post("/api/v1/tasks/", headers=auth_headers, json={
        "title": "New Task",
        "description": "A new task",
        "priority": "high",
        "project_id": str(test_project.id),
    })
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "New Task"
    assert data["priority"] == "high"
    assert data["position"] == 0


def test_create_task_empty_title(client, auth_headers, test_project):
    response = client.post("/api/v1/tasks/", headers=auth_headers, json={
        "title": "",
        "project_id": str(test_project.id),
    })
    assert response.status_code == 422


def test_get_task(client, auth_headers, test_task):
    response = client.get(f"/api/v1/tasks/{test_task.id}", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Test Task"
    assert data["assignee"]["email"] == "test@example.com"


def test_get_task_not_found(client, auth_headers):
    from uuid import uuid4
    response = client.get(f"/api/v1/tasks/{uuid4()}", headers=auth_headers)
    assert response.status_code == 404


def test_update_task(client, auth_headers, test_task):
    response = client.patch(f"/api/v1/tasks/{test_task.id}", headers=auth_headers, json={
        "title": "Updated Task",
        "status": "in_progress",
        "priority": "critical",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated Task"
    assert data["status"] == "in_progress"
    assert data["priority"] == "critical"


def test_delete_task(client, auth_headers, test_task):
    response = client.delete(f"/api/v1/tasks/{test_task.id}", headers=auth_headers)
    assert response.status_code == 204

    response = client.get(f"/api/v1/tasks/{test_task.id}", headers=auth_headers)
    assert response.status_code == 404


def test_reorder_tasks(client, auth_headers, test_task, test_project):
    task2_response = client.post("/api/v1/tasks/", headers=auth_headers, json={
        "title": "Second Task",
        "project_id": str(test_project.id),
    })
    task2 = task2_response.json()

    response = client.post("/api/v1/tasks/reorder", headers=auth_headers, json={
        "items": [
            {"task_id": str(test_task.id), "position": 1},
            {"task_id": task2["id"], "position": 0},
        ],
    })
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
