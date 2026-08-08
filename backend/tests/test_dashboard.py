def test_get_stats(client, auth_headers, test_project, test_task):
    response = client.get("/api/v1/dashboard/stats", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total_projects"] == 1
    assert data["total_tasks"] == 1
    assert data["completed_tasks"] == 0
    assert data["in_progress_tasks"] == 0
    assert data["completion_rate"] == 0.0
    assert "todo" in data["status_breakdown"]
    assert "medium" in data["priority_breakdown"]
    assert len(data["recent_tasks"]) == 1


def test_get_stats_empty(client, auth_headers):
    response = client.get("/api/v1/dashboard/stats", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total_projects"] == 0
    assert data["total_tasks"] == 0
    assert data["completion_rate"] == 0.0
    assert data["recent_tasks"] == []


def test_get_stats_completion_rate(client, auth_headers, test_project, db_session, test_user):
    from backend.models.models import Task, TaskStatus, TaskPriority
    for i in range(4):
        task = Task(
            title=f"Task {i}",
            status=TaskStatus.done,
            priority=TaskPriority.medium,
            project_id=test_project.id,
            assignee_id=test_user.id,
            position=i,
        )
        db_session.add(task)
    task = Task(
        title="In Progress Task",
        status=TaskStatus.in_progress,
        priority=TaskPriority.high,
        project_id=test_project.id,
        assignee_id=test_user.id,
        position=4,
    )
    db_session.add(task)
    db_session.commit()

    response = client.get("/api/v1/dashboard/stats", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total_tasks"] == 5
    assert data["completed_tasks"] == 4
    assert data["in_progress_tasks"] == 1
    assert data["completion_rate"] == 80.0
