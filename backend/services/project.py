from uuid import UUID
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.models.models import Project, Task, User
from backend.schemas.project import ProjectCreate, ProjectUpdate, ProjectOut


def get_user_projects(db: Session, user: User) -> list[ProjectOut]:
    projects = db.query(Project).filter(Project.owner_id == user.id).order_by(Project.created_at.desc()).all()
    result = []
    for p in projects:
        task_count = db.query(func.count(Task.id)).filter(Task.project_id == p.id).scalar()
        out = ProjectOut.model_validate(p)
        out.task_count = task_count
        result.append(out)
    return result


def get_project_by_id(db: Session, project_id: UUID, user: User) -> Project | None:
    return db.query(Project).filter(Project.id == project_id, Project.owner_id == user.id).first()


def get_project_or_404(db: Session, project_id: UUID, user: User) -> Project:
    project = get_project_by_id(db, project_id, user)
    if not project:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def create_project(db: Session, payload: ProjectCreate, user: User) -> ProjectOut:
    project = Project(**payload.model_dump(), owner_id=user.id)
    db.add(project)
    db.commit()
    db.refresh(project)
    out = ProjectOut.model_validate(project)
    out.task_count = 0
    return out


def update_project(db: Session, project: Project, payload: ProjectUpdate) -> ProjectOut:
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)
    task_count = db.query(func.count(Task.id)).filter(Task.project_id == project.id).scalar()
    out = ProjectOut.model_validate(project)
    out.task_count = task_count
    return out


def delete_project(db: Session, project: Project) -> None:
    db.delete(project)
    db.commit()
