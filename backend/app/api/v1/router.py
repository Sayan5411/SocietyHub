from fastapi import APIRouter

from app.api.v1.endpoints import health, auth, users
from app.api.v1.endpoints.community import societies_router

api_router = APIRouter()

api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(societies_router, prefix="/communities", tags=["communities"])