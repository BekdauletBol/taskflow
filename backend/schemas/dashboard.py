from datetime import datetime
from typing import Dict, List
from uuid import UUID
from pydantic import BaseModel
from backend.models.models import TaskStatus, TaskPriority


class RecentTask(BaseModel):
    id: UUID
    title: str
    status: TaskStatus
    priority: TaskPriority
    project_id: UUID
    updated_at: datetime


class DashboardStats(BaseModel):
    total_projects: int
    total_tasks: int
    completed_tasks: int
    in_progress_tasks: int
    completion_rate: float
    status_breakdown: Dict[str, int]
    priority_breakdown: Dict[str, int]
    recent_tasks: List[RecentTask]
