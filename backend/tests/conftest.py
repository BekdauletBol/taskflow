import os
import pytest

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["SECRET_KEY"] = "test-secret-key-for-testing-32chars"
os.environ["ALGORITHM"] = "HS256"
os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"] = "60"
os.environ["ALLOWED_ORIGINS"] = '["http://localhost:3000"]'

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database.session import get_base, get_engine, get_db
from backend.main import app
from backend.models.models import User, Project, Task, TaskStatus, TaskPriority, ProjectStatus
from backend.auth.auth import hash_password

_base = get_base()
_orig_engine = get_engine()

_test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
_base.metadata.bind = _test_engine
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_test_engine)


@pytest.fixture(scope="function")
def db_session():
    _base.metadata.create_all(bind=_test_engine)
    session = TestSessionLocal()
    try:
        yield session
    finally:
        session.close()
        _base.metadata.drop_all(bind=_test_engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def test_user(db_session):
    user = User(
        email="test@example.com",
        name="Test User",
        hashed_password=hash_password("password123"),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def auth_headers(client, test_user):
    response = client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "password123",
    })
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def test_project(db_session, test_user):
    project = Project(
        name="Test Project",
        description="A test project",
        color="#6366f1",
        status=ProjectStatus.active,
        owner_id=test_user.id,
    )
    db_session.add(project)
    db_session.commit()
    db_session.refresh(project)
    return project


@pytest.fixture
def test_task(db_session, test_user, test_project):
    task = Task(
        title="Test Task",
        description="A test task",
        status=TaskStatus.todo,
        priority=TaskPriority.medium,
        project_id=test_project.id,
        assignee_id=test_user.id,
        position=0,
    )
    db_session.add(task)
    db_session.commit()
    db_session.refresh(task)
    return task
