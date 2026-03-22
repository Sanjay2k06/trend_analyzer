from collections import Counter, defaultdict
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, Query, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.services.container import ServiceContainer

router = APIRouter(prefix="/trends", tags=["trends"])


def get_services(request: Request) -> ServiceContainer:
    return request.app.state.services


@router.get("")
async def get_trends(
    days: int = Query(default=7, ge=1, le=90),
    db: AsyncIOMotorDatabase = Depends(get_database),
    services: ServiceContainer = Depends(get_services),
):
    window_start = datetime.now(UTC) - timedelta(days=days)

    articles = []
    sentiments = []

    async for article in db.articles.find({"created_at": {"$gte": window_start}}).sort("created_at", -1).limit(800):
        articles.append(article)

    article_ids = [str(item["_id"]) for item in articles]
    if article_ids:
        async for sentiment in db.sentiment_results.find({"article_id": {"$in": article_ids}}):
            sentiments.append(sentiment)

    trend_payload = services.trend_service.calculate_trends(articles=articles, sentiments=sentiments)
    top_sources = Counter(a.get("source", "Unknown") for a in articles)

    timeline_map: dict[str, dict] = defaultdict(lambda: {"positive": 0, "negative": 0, "neutral": 0})
    for sentiment in sentiments:
        analyzed_at = sentiment.get("analyzed_at")
        key = analyzed_at.strftime("%Y-%m-%d") if analyzed_at else "unknown"
        label = sentiment.get("sentiment_label", "neutral")
        if label in timeline_map[key]:
            timeline_map[key][label] += 1

    sentiment_timeline = [
        {
            "date": date,
            "positive": counts["positive"],
            "negative": counts["negative"],
            "neutral": counts["neutral"],
        }
        for date, counts in sorted(timeline_map.items())
    ]

    return {
        **trend_payload,
        "top_sources": dict(top_sources.most_common(8)),
        "sentiment_timeline": sentiment_timeline,
        "window_days": days,
        "article_count": len(articles),
    }
