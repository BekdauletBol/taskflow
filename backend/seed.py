#!/usr/bin/env python3
"""Seed script: creates demo users, projects and tasks."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime, timedelta
from backend.database.session import get_base, get_engine
from backend.models.models import User, Project, Task, TaskStatus, TaskPriority, ProjectStatus
from backend.auth.auth import hash_password

Base = get_base()
engine = get_engine()
Base.metadata.create_all(bind=engine)

from backend.database.session import get_db
db_session = next(get_db())

def seed():
    if db_session.query(User).count() > 0:
        print("Database already seeded.")
        return

    users = [
        User(email="alex@taskflow.dev", name="Alex Johnson", hashed_password=hash_password("password123")),
        User(email="sarah@taskflow.dev", name="Sarah Chen", hashed_password=hash_password("password123")),
    ]
    db_session.add_all(users)
    db_session.commit()

    projects_data = [
        {"name": "Website Redesign", "description": "Redesign company website with modern UI/UX", "color": "#6366f1", "status": ProjectStatus.active},
        {"name": "Mobile App v2", "description": "Build next gen mobile app for iOS and Android", "color": "#8b5cf6", "status": ProjectStatus.active},
        {"name": "API Integration", "description": "Integrate third-party payment and analytics APIs", "color": "#06b6d4", "status": ProjectStatus.on_hold},
        {"name": "Marketing Dashboard", "description": "Analytics dashboard for marketing team", "color": "#10b981", "status": ProjectStatus.completed},
    ]

    projects = []
    for pd in projects_data:
        p = Project(**pd, owner_id=users[0].id)
        db_session.add(p)
        projects.append(p)
    db_session.commit()

    tasks_data = [
        {"title": "Define design system", "description": "Create color palette, typography and components", "status": TaskStatus.done, "priority": TaskPriority.high, "project_id": projects[0].id, "assignee_id": users[0].id, "position": 0},
        {"title": "Design landing page mockups", "description": "Create hi-fi mockups in Figma", "status": TaskStatus.done, "priority": TaskPriority.high, "project_id": projects[0].id, "assignee_id": users[1].id, "position": 1},
        {"title": "Implement responsive navbar", "description": "Build sticky nav with mobile hamburger menu", "status": TaskStatus.in_progress, "priority": TaskPriority.medium, "project_id": projects[0].id, "assignee_id": users[0].id, "position": 0, "due_date": datetime.utcnow() + timedelta(days=3)},
        {"title": "Hero section animations", "description": "Add scroll-triggered animations with Framer Motion", "status": TaskStatus.in_progress, "priority": TaskPriority.low, "project_id": projects[0].id, "assignee_id": users[1].id, "position": 1},
        {"title": "SEO optimization", "description": "Add meta tags, structured data and sitemap", "status": TaskStatus.todo, "priority": TaskPriority.medium, "project_id": projects[0].id, "assignee_id": None, "position": 0, "due_date": datetime.utcnow() + timedelta(days=7)},
        {"title": "Performance audit", "description": "Achieve Lighthouse score > 90", "status": TaskStatus.todo, "priority": TaskPriority.high, "project_id": projects[0].id, "assignee_id": users[0].id, "position": 1},
        {"title": "Cross-browser testing", "description": "Test on Chrome, Firefox, Safari, Edge", "status": TaskStatus.in_review, "priority": TaskPriority.medium, "project_id": projects[0].id, "assignee_id": users[1].id, "position": 0},
        {"title": "Authentication flow", "description": "Login, register, password reset screens", "status": TaskStatus.done, "priority": TaskPriority.critical, "project_id": projects[1].id, "assignee_id": users[0].id, "position": 0},
        {"title": "Push notifications setup", "description": "Configure FCM for Android and APNs for iOS", "status": TaskStatus.in_progress, "priority": TaskPriority.high, "project_id": projects[1].id, "assignee_id": users[0].id, "position": 0, "due_date": datetime.utcnow() + timedelta(days=5)},
        {"title": "Offline mode support", "description": "Cache data with SQLite for offline access", "status": TaskStatus.todo, "priority": TaskPriority.medium, "project_id": projects[1].id, "assignee_id": None, "position": 0},
        {"title": "App Store submission", "description": "Prepare assets and submit to App Store Connect", "status": TaskStatus.todo, "priority": TaskPriority.high, "project_id": projects[1].id, "assignee_id": users[0].id, "position": 1, "due_date": datetime.utcnow() + timedelta(days=14)},
        {"title": "Stripe payment integration", "description": "Implement checkout and subscription billing", "status": TaskStatus.in_progress, "priority": TaskPriority.critical, "project_id": projects[2].id, "assignee_id": users[0].id, "position": 0, "due_date": datetime.utcnow() + timedelta(days=2)},
        {"title": "Webhook handling", "description": "Handle Stripe webhooks for payment events", "status": TaskStatus.todo, "priority": TaskPriority.high, "project_id": projects[2].id, "assignee_id": None, "position": 0},
        {"title": "GA4 data pipeline", "description": "Fetch and aggregate Google Analytics data", "status": TaskStatus.done, "priority": TaskPriority.high, "project_id": projects[3].id, "assignee_id": users[1].id, "position": 0},
        {"title": "Revenue charts", "description": "MRR, ARR and churn rate visualizations", "status": TaskStatus.done, "priority": TaskPriority.high, "project_id": projects[3].id, "assignee_id": users[0].id, "position": 1},
        {"title": "Export to CSV", "description": "Allow exporting report data to CSV", "status": TaskStatus.done, "priority": TaskPriority.low, "project_id": projects[3].id, "assignee_id": users[1].id, "position": 2},
    ]

    for td in tasks_data:
        db_session.add(Task(**td))
    db_session.commit()
    print(f"Seeded {len(users)} users, {len(projects)} projects, {len(tasks_data)} tasks.")
    print("\nDemo credentials:")
    print("  Email: alex@taskflow.dev")
    print("  Password: password123")

if __name__ == "__main__":
    try:
        seed()
    finally:
        db_session.close()
