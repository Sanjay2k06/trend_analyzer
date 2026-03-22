from fastapi import APIRouter, Depends, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from redis.asyncio import Redis

from app.core.database import get_database, get_redis
from app.core.logging import get_logger
from app.schemas.article_schema import NewsFetchResponse
from app.services.cache_service import CacheService
from app.services.container import ServiceContainer

router = APIRouter(prefix="/news", tags=["news"])
logger = get_logger(__name__)


def get_services(request: Request) -> ServiceContainer:
    return request.app.state.services


@router.get("", response_model=NewsFetchResponse)
async def fetch_news(
    query: str,
    include_twitter: bool = True,
    page_size: int = 50,
    from_date: str | None = None,
    to_date: str | None = None,
    services: ServiceContainer = Depends(get_services),
    redis_client: Redis = Depends(get_redis),
    _: AsyncIOMotorDatabase = Depends(get_database),
) -> NewsFetchResponse:
    cache = CacheService(redis_client)
    cache_key = f"news:{query.lower()}:{include_twitter}:{page_size}:{from_date}:{to_date}"

    cached = await cache.get_json(cache_key)
    if cached:
        logger.info("news_cache_hit", query=query)
        return NewsFetchResponse(**cached)

    articles = await services.news_service.fetch_news(
        query=query,
        include_twitter=include_twitter,
        page_size=page_size,
        from_date=from_date,
        to_date=to_date,
    )
    payload = {
        "query": query,
        "total_articles": len(articles),
        "articles": articles,
    }

    await cache.set_json(cache_key, payload)
    logger.info("news_cache_miss", query=query, total_articles=len(articles))
    return NewsFetchResponse(**payload)


@router.delete("/cache/{query}")
async def invalidate_cached_query(
    query: str,
    redis_client: Redis = Depends(get_redis),
):
    cache_key_prefix = f"news:{query.lower()}:"
    keys = await redis_client.keys(f"{cache_key_prefix}*")
    if keys:
        await redis_client.delete(*keys)
    return {"query": query, "removed_cache_keys": len(keys)}
