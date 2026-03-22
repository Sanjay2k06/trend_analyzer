import json
from typing import Any

from redis.asyncio import Redis

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)


class CacheService:
    def __init__(self, redis_client: Redis) -> None:
        self.redis = redis_client
        self.settings = get_settings()

    async def get_json(self, key: str) -> dict[str, Any] | None:
        try:
            value = await self.redis.get(key)
            if value is None:
                return None
            return json.loads(value)
        except Exception as e:
            logger.warning("cache_get_failed", key=key, error=str(e))
            return None

    async def set_json(self, key: str, payload: dict[str, Any], ttl_seconds: int | None = None) -> None:
        try:
            ttl = ttl_seconds if ttl_seconds is not None else self.settings.cache_ttl_seconds
            await self.redis.set(name=key, value=json.dumps(payload), ex=ttl)
        except Exception as e:
            logger.warning("cache_set_failed", key=key, error=str(e))
