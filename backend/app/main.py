import logging
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.config import get_settings
from app.database.init_db import check_db_connection, init_db
import os

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s — %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    stream=sys.stdout,
)
logger = logging.getLogger(__name__)

settings = get_settings()

if os.getenv("ENVIRONMENT", "development") != "production":
    os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Startup / shutdown lifecycle.
    Everything before `yield` runs on startup.
    Everything after `yield` runs on shutdown.
    """
    logger.info("━━━ JobRadar API starting up ━━━")
    logger.info("Environment : %s", settings.app_env)
    logger.info("Database    : %s:%s/%s", settings.postgres_host, settings.postgres_port, settings.postgres_db)

    if not await check_db_connection():
        logger.critical("Cannot reach PostgreSQL — aborting startup.")
        sys.exit(1)

    await init_db()

    # Next phase: start background scheduler here
    # from app.workers.scheduler import start_scheduler
    # await start_scheduler()

    logger.info("━━━ Startup complete — ready to accept requests ━━━")

    yield  # <= app runs here

    logger.info("━━━ JobRadar API shutting down ━━━")

    # Next phase: stop scheduler here
    # await stop_scheduler()


app = FastAPI(
    title="JobRadar API",
    description="Personal job application tracker — powered by Gmail + AI",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.app_env == "development" else None,
    redoc_url="/redoc" if settings.app_env == "development" else None,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(api_router)

@app.get("/health", tags=["meta"])
async def health():
    """
    Simple liveness check — Docker and your browser can hit this.
    Returns DB connectivity so you know the full stack is up.
    """
    db_ok = await check_db_connection()
    return {
        "status":      "ok" if db_ok else "degraded",
        "db":          "connected" if db_ok else "unreachable",
        "environment": settings.app_env,
        "version":     "0.1.0",
    }