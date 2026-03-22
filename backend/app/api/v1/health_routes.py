from fastapi import APIRouter, Request

from app.core.config import get_settings
from app.core.database import check_dependencies

router = APIRouter(tags=["health"])
settings = get_settings()


@router.get("/health")
async def health_check(request: Request):
    deps = await check_dependencies()
    model_loaded = request.app.state.services.sentiment_service.is_model_loaded

    ok = deps["mongodb"]["ok"] and deps["redis"]["ok"] and model_loaded

    return {
        "status": "ok" if ok else "degraded",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "dependencies": {
            **deps,
            "ai_model": {"ok": model_loaded},
        },
    }
