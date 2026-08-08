from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.models.models import Project, Task, TaskStatus, User
from backend.schemas.dashboard import DashboardStats, RecentTask


def get_dashboard_stats(db: Session, user: User) -> DashboardStats:
    total_projects = db.query(func.count(Project.id)).filter(Project.owner_id == user.id).scalar()
    total_tasks = (
        db.query(func.count(Task.id))
        .join(Project)
        .filter(Project.owner_id == user.id)
        .scalar()
    )
    completed_tasks = (
        db.query(func.count(Task.id))
        .join(Project)
        .filter(Project.owner_id == user.id, Task.status == TaskStatus.done)
        .scalar()
    )
    in_progress_tasks = (
        db.query(func.count(Task.id))
        .join(Project)
        .filter(Project.owner_id == user.id, Task.status == TaskStatus.in_progress)
        .scalar()
    )

    status_breakdown = (
        db.query(Task.status, func.count(Task.id))
        .join(Project)
        .filter(Project.owner_id == user.id)
        .group_by(Task.status)
        .all()
    )

    priority_breakdown = (
        db.query(Task.priority, func.count(Task.id))
        .join(Project)
        .filter(Project.owner_id == user.id)
        .group_by(Task.priority)
        .all()
    )

    recent_tasks = (
        db.query(Task)
        .join(Project)
        .filter(Project.owner_id == user.id)
        .order_by(Task.updated_at.desc())
        .limit(5)
        .all()
    )

    return DashboardStats(
        total_projects=total_projects,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        in_progress_tasks=in_progress_tasks,
        completion_rate=round((completed_tasks / total_tasks * 100) if total_tasks else 0, 1),
        status_breakdown={s.value: c for s, c in status_breakdown},
        priority_breakdown={p.value: c for p, c in priority_breakdown},
        recent_tasks=[
            RecentTask(
                id=t.id,
                title=t.title,
                status=t.status,
                priority=t.priority,
                project_id=t.project_id,
                updated_at=t.updated_at,
            )
            for t in recent_tasks
        ],
    )
