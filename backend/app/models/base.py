from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Single shared base for all ORM models."""
    pass