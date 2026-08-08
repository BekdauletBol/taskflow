# TaskFlow Backend

FastAPI + SQLAlchemy + PostgreSQL REST API for the TaskFlow project management app.

## Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy env file
cp .env.example .env
# Edit .env with your database URL and secret key

# Create database tables (or use Alembic)
python -c "from backend.database.session import Base, engine; Base.metadata.create_all(bind=engine)"

# Seed demo data
python -m backend.seed

# Run server
uvicorn backend.main:app --reload --port 8000
```

## API Docs

- Swagger: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/api/redoc

## Database Migrations (Alembic)

```bash
# Generate migration after model changes
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback
alembic downgrade -1
```

## Running Tests

```bash
pytest backend/tests/ -v
```

## Project Structure

```
backend/
├── alembic/            # Database migrations
├── auth/               # JWT auth utilities
├── config/             # App settings (pydantic-settings)
├── database/           # SQLAlchemy engine & session
├── models/             # ORM models (User, Project, Task)
├── routers/            # FastAPI route handlers
├── schemas/            # Pydantic request/response schemas
├── services/           # Business logic layer
├── tests/              # Pytest test suite
├── main.py             # FastAPI app entrypoint
├── seed.py             # Demo data seeder
└── requirements.txt
```

## Demo Credentials

- Email: `alex@taskflow.dev`
- Password: `password123`
