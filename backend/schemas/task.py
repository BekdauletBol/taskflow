from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, field_validator
from backend.models.models import TaskStatus, TaskPriority
from backend.schemas.user import UserOut


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.todo
    priority: TaskPriority = TaskPriority.medium
    due_date: Optional[datetime] = None
    assignee_id: Optional[UUID] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Task title cannot be empty")
        return v.strip()


class TaskCreate(TaskBase):
    project_id: UUID


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[datetime] = None
    assignee_id: Optional[UUID] = None
    position: Optional[int] = None


class TaskReorder(BaseModel):
    task_id: UUID
    position: int


class TaskReorderRequest(BaseModel):
    items: list[TaskReorder]


class TaskOut(TaskBase):
    id: UUID
    project_id: UUID
    position: int
    created_at: datetime
    updated_at: datetime
    assignee: Optional[UserOut] = None

    model_config = {"from_attributes": True}
