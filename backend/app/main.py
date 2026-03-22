from contextlib import asynccontextmanager
from datetime import UTC, datetime
from time import perf_counter
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address

from app.api.v1.analysis_routes import router as analysis_router
from app.api.v1.advanced_routes import (
    attach_scheduler,
    router as advanced_router,
    shutdown_scheduler,
)
from app.api.v1.health_routes import router as health_router
from app.api.v1.news_routes import router as news_router
from app.api.v1.trend_routes import router as trend_router
from app.core.config import get_settings
from app.core.database import connect_datastores, disconnect_datastores, get_database
from app.core.exceptions import (
    ExternalAPIError,
    InvalidRequestError,
    external_api_exception_handler,
    generic_exception_handler,
    invalid_request_exception_handler,
)
from app.core.logging import configure_logging, get_logger
from app.services.container import build_service_container

settings = get_settings()
configure_logging()
logger = get_logger(__name__)
STARTED_AT = datetime.now(UTC)

limiter = Limiter(key_func=get_remote_address, default_limits=[settings.rate_limit])


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_datastores()
    app.state.services = build_service_container()
    app.state.services.sentiment_service.load_model()
    app.state.mongo_db = get_database()
    app.state.started_at = STARTED_AT
    attach_scheduler(app)
    logger.info("application_started", app_name=settings.app_name)
    try:
        yield
    finally:
        await shutdown_scheduler(app)
        await disconnect_datastores()
        logger.info("application_stopped")


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    start = perf_counter()
    request_id = request.headers.get("X-Request-ID", str(uuid4()))
    request.state.request_id = request_id
    response = await call_next(request)
    elapsed_ms = (perf_counter() - start) * 1000
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=()"
    logger.info(
        "http_request",
        request_id=request_id,
        method=request.method,
        path=request.url.path,
        status_code=response.status_code,
        elapsed_ms=round(elapsed_ms, 2),
    )
    return response


@app.exception_handler(ExternalAPIError)
async def handle_external_api_error(request: Request, exc: ExternalAPIError):
    return await external_api_exception_handler(request, exc)


@app.exception_handler(InvalidRequestError)
async def handle_invalid_request_error(request: Request, exc: InvalidRequestError):
    return await invalid_request_exception_handler(request, exc)


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(_: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={
            "error": {
                "type": "rate_limited",
                "message": str(exc.detail),
            }
        },
    )


@app.exception_handler(Exception)
async def handle_generic_exception(request: Request, exc: Exception):
    logger.error("unhandled_exception", error=str(exc))
    return await generic_exception_handler(request, exc)


app.include_router(health_router)
app.include_router(news_router, prefix=settings.api_prefix)
app.include_router(analysis_router, prefix=settings.api_prefix)
app.include_router(trend_router, prefix=settings.api_prefix)
app.include_router(advanced_router, prefix=settings.api_prefix)
