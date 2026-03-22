from typing import Any

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from redis.asyncio import Redis

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)
settings = get_settings()

mongo_client: AsyncIOMotorClient | None = None
mongo_db: AsyncIOMotorDatabase | None = None
redis_client: Redis | None = None


async def connect_datastores() -> None:
    global mongo_client, mongo_db, redis_client

    mongo_client = AsyncIOMotorClient(settings.mongodb_uri)
    mongo_db = mongo_client[settings.mongodb_db]

    redis_client = Redis.from_url(settings.redis_uri, decode_responses=True)

    await mongo_db.articles.create_index("url", unique=False)
    await mongo_db.articles.create_index("session_id")
    await mongo_db.articles.create_index("published_at")
    await mongo_db.sentiment_results.create_index("article_id")
    await mongo_db.sentiment_results.create_index("session_id")
    await mongo_db.analysis_sessions.create_index("created_at")
    await mongo_db.analysis_sessions.create_index("query")
    await mongo_db.watchlists.create_index("keyword", unique=True)
    await mongo_db.watchlists.create_index("created_at")
    await mongo_db.watchlists.create_index("enabled")
    await mongo_db.alert_rules.create_index("created_at")
    await mongo_db.alert_events.create_index("created_at")
    await mongo_db.alert_events.create_index("event_type")

    logger.info("datastore_connected", mongodb_db=settings.mongodb_db, redis_uri=settings.redis_uri)


async def disconnect_datastores() -> None:
    global mongo_client, redis_client

    if mongo_client:
        mongo_client.close()

    if redis_client:
        await redis_client.close()

    logger.info("datastore_disconnected")


def get_database() -> AsyncIOMotorDatabase:
    if mongo_db is None:
        raise RuntimeError("MongoDB is not initialized")
    return mongo_db


def get_redis() -> Redis:
    if redis_client is None:
        raise RuntimeError("Redis is not initialized")
    return redis_client


async def check_dependencies() -> dict[str, Any]:
    status = {
        "mongodb": {"ok": False},
        "redis": {"ok": False},
    }

    try:
        db = get_database()
        await db.command("ping")
        status["mongodb"] = {"ok": True}
    except Exception as exc:  # noqa: BLE001
        status["mongodb"] = {"ok": False, "error": str(exc)}

    try:
        redis = get_redis()
        pong = await redis.ping()
        status["redis"] = {"ok": bool(pong)}
    except Exception as exc:  # noqa: BLE001
        status["redis"] = {"ok": False, "error": str(exc)}

    return status
