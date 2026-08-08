from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from backend.database.session import get_db
from backend.models.models import User
from backend.schemas.project import ProjectCreate, ProjectUpdate, ProjectOut
from backend.auth.auth import get_current_user
from backend.services.project import (
    get_user_projects,
    get_project_or_404,
    create_project,
    update_project,
    delete_project,
)

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("/", response_model=List[ProjectOut])
def list_projects(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_user_projects(db, current_user)


@router.post("/", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project_endpoint(payload: ProjectCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return create_project(db, payload, current_user)


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    project = get_project_or_404(db, project_id, current_user)
    from sqlalchemy import func
    from backend.models.models import Task
    task_count = db.query(func.count(Task.id)).filter(Task.project_id == project.id).scalar()
    out = ProjectOut.model_validate(project)
    out.task_count = task_count
    return out


@router.patch("/{project_id}", response_model=ProjectOut)
def update_project_endpoint(project_id: UUID, payload: ProjectUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    project = get_project_or_404(db, project_id, current_user)
    return update_project(db, project, payload)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project_endpoint(project_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    project = get_project_or_404(db, project_id, current_user)
    delete_project(db, project)
