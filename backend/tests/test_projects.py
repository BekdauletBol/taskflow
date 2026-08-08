def test_list_projects(client, auth_headers, test_project):
    response = client.get("/api/v1/projects/", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Test Project"
    assert data[0]["task_count"] == 0


def test_list_projects_empty(client, auth_headers):
    response = client.get("/api/v1/projects/", headers=auth_headers)
    assert response.status_code == 200
    assert response.json() == []


def test_create_project(client, auth_headers):
    response = client.post("/api/v1/projects/", headers=auth_headers, json={
        "name": "New Project",
        "description": "A new project",
        "color": "#8b5cf6",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "New Project"
    assert data["color"] == "#8b5cf6"
    assert data["task_count"] == 0


def test_create_project_invalid_color(client, auth_headers):
    response = client.post("/api/v1/projects/", headers=auth_headers, json={
        "name": "Bad Color Project",
        "color": "not-a-color",
    })
    assert response.status_code == 422


def test_get_project(client, auth_headers, test_project):
    response = client.get(f"/api/v1/projects/{test_project.id}", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Project"


def test_get_project_not_found(client, auth_headers):
    from uuid import uuid4
    response = client.get(f"/api/v1/projects/{uuid4()}", headers=auth_headers)
    assert response.status_code == 404


def test_update_project(client, auth_headers, test_project):
    response = client.patch(f"/api/v1/projects/{test_project.id}", headers=auth_headers, json={
        "name": "Updated Project",
        "status": "on_hold",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Updated Project"
    assert data["status"] == "on_hold"


def test_delete_project(client, auth_headers, test_project):
    response = client.delete(f"/api/v1/projects/{test_project.id}", headers=auth_headers)
    assert response.status_code == 204

    response = client.get(f"/api/v1/projects/{test_project.id}", headers=auth_headers)
    assert response.status_code == 404


def test_project_task_count(client, auth_headers, test_project, test_task):
    response = client.get(f"/api/v1/projects/{test_project.id}", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["task_count"] == 1
