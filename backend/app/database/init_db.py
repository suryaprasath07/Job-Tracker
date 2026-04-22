import logging

from sqlalchemy import text

from app.database.connection import engine
from app.models import Base

logger = logging.getLogger(__name__)


async def init_db() -> None:
    """
    Create all tables that don't exist yet.

    Called once on app startup (lifespan).
    Safe to run repeatedly — CREATE TABLE IF NOT EXISTS semantics.

    Note: Once the schema stabilises, switch to Alembic migrations
    and remove this function so migrations are the single source of truth.
    """
    async with engine.begin() as conn:
        logger.info("Running DB init — creating tables if not exist…")
        await conn.run_sync(Base.metadata.create_all)
        logger.info("DB init complete.")


async def check_db_connection() -> bool:
    """
    Health-check helper — called by /health endpoint.
    Returns True if the DB is reachable, False otherwise.
    """
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        return True
    except Exception as exc:
        logger.error("DB health check failed: %s", exc)
        return False