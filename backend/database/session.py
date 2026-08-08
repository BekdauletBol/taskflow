from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import os

_engine = None
_SessionLocal = None
Base = None


def _get_database_url():
    url = os.environ.get("DATABASE_URL")
    if url:
        return url
    from backend.config.settings import get_settings
    settings = get_settings()
    return settings.database_url


def _init_engine():
    global _engine, _SessionLocal, Base
    if _engine is not None:
        return
    from sqlalchemy.ext.declarative import declarative_base
    Base = declarative_base()
    url = _get_database_url()
    _engine = create_engine(url, pool_pre_ping=True)
    _SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)


def get_engine():
    _init_engine()
    return _engine


def get_base():
    _init_engine()
    return Base


def get_db():
    _init_engine()
    db = _SessionLocal()
    try:
        yield db
    finally:
        db.close()
