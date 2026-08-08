from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.orm import Session
from backend.database.session import get_db
from backend.models.models import User
from backend.schemas.task import TaskCreate, TaskUpdate, TaskOut, TaskReorderRequest
from backend.auth.auth import get_current_user
from backend.services.task import (
    get_tasks,
    get_task_or_404,
    create_task,
    update_task,
    delete_task,
    reorder_tasks,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=List[TaskOut])
def list_tasks(
    project_id: Optional[UUID] = Query(None),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_tasks(db, current_user, project_id, status, priority)


@router.post("/", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task_endpoint(payload: TaskCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return create_task(db, payload, current_user)


@router.get("/{task_id}", response_model=TaskOut)
def get_task(task_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_task_or_404(db, task_id, current_user)


@router.patch("/{task_id}", response_model=TaskOut)
def update_task_endpoint(task_id: UUID, payload: TaskUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = get_task_or_404(db, task_id, current_user)
    return update_task(db, task, payload)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task_endpoint(task_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = get_task_or_404(db, task_id, current_user)
    delete_task(db, task)


@router.post("/reorder", response_model=List[TaskOut])
def reorder_tasks_endpoint(payload: TaskReorderRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return reorder_tasks(db, payload, current_user)
