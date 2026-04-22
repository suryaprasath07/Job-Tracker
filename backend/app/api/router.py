from fastapi import APIRouter

from app.api.v1 import auth

# Root API router — mounted at /api in main.py
api_router = APIRouter(prefix="/api")

# v1 routes
api_router.include_router(auth.router, prefix="/v1")

# Next phase — uncomment as you build each module:
# from app.api.v1 import accounts, jobs, sync
# api_router.include_router(accounts.router, prefix="/v1")
# api_router.include_router(jobs.router,     prefix="/v1")
# api_router.include_router(sync.router,     prefix="/v1")