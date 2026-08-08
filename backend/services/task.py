from uuid import UUID
from typing import Optional
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from backend.models.models import Task, Project, User
from backend.schemas.task import TaskCreate, TaskUpdate, TaskOut, TaskReorderRequest


def get_tasks(
    db: Session,
    user: User,
    project_id: Optional[UUID] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
) -> list[TaskOut]:
    query = (
        db.query(Task)
        .join(Project, Task.project_id == Project.id)
        .filter(Project.owner_id == user.id)
        .options(joinedload(Task.assignee))
    )
    if project_id:
        query = query.filter(Task.project_id == project_id)
    if status:
        query = query.filter(Task.status == status)
    if priority:
        query = query.filter(Task.priority == priority)
    return query.order_by(Task.position, Task.created_at.desc()).all()


def get_task_by_id(db: Session, task_id: UUID, user: User) -> Task | None:
    return (
        db.query(Task)
        .join(Project, Task.project_id == Project.id)
        .filter(Task.id == task_id, Project.owner_id == user.id)
        .options(joinedload(Task.assignee))
        .first()
    )


def get_task_or_404(db: Session, task_id: UUID, user: User) -> Task:
    task = get_task_by_id(db, task_id, user)
    if not task:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Task not found")
    return task


def verify_project_access(db: Session, project_id: UUID, user: User) -> Project:
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == user.id).first()
    if not project:
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Access denied")
    return project


def create_task(db: Session, payload: TaskCreate, user: User) -> TaskOut:
    verify_project_access(db, payload.project_id, user)
    max_pos = db.query(Task).filter(
        Task.project_id == payload.project_id, Task.status == payload.status
    ).count()
    task = Task(**payload.model_dump(), position=max_pos)
    db.add(task)
    db.commit()
    db.refresh(task)
    return db.query(Task).options(joinedload(Task.assignee)).filter(Task.id == task.id).first()


def update_task(db: Session, task: Task, payload: TaskUpdate) -> TaskOut:
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return db.query(Task).options(joinedload(Task.assignee)).filter(Task.id == task.id).first()


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()


def reorder_tasks(db: Session, payload: TaskReorderRequest, user: User) -> list[TaskOut]:
    for item in payload.items:
        task = (
            db.query(Task)
            .join(Project, Task.project_id == Project.id)
            .filter(Task.id == item.task_id, Project.owner_id == user.id)
            .first()
        )
        if task:
            task.position = item.position
    db.commit()
    return (
        db.query(Task)
        .join(Project, Task.project_id == Project.id)
        .filter(Project.owner_id == user.id)
        .options(joinedload(Task.assignee))
        .order_by(Task.position, Task.created_at.desc())
        .all()
    )
