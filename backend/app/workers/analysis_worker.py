from collections import Counter

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.logging import get_logger
from app.models.analysis_model import sentiment_document
from app.models.article_model import article_document
from app.services.sentiment_service import SentimentService

logger = get_logger(__name__)


async def run_analysis_pipeline(
    db: AsyncIOMotorDatabase,
    session_id: str,
    query: str,
    articles: list[dict],
    sentiment_service: SentimentService,
) -> dict:
    article_ids: list[str] = []

    if not articles:
        await db.analysis_sessions.update_one(
            {"_id": ObjectId(session_id)},
            {
                "$set": {
                    "status": "completed",
                    "total_articles": 0,
                    "positive_count": 0,
                    "negative_count": 0,
                    "neutral_count": 0,
                }
            },
        )
        return {
            "session_id": session_id,
            "query": query,
            "total_articles": 0,
            "positive_count": 0,
            "negative_count": 0,
            "neutral_count": 0,
            "average_confidence": 0.0,
            "top_sources": {},
            "status": "completed",
        }

    for article in articles:
        insert_result = await db.articles.insert_one(
            article_document({**article, "session_id": session_id})
        )
        article_ids.append(str(insert_result.inserted_id))

    sentiments = sentiment_service.analyze_batch([a.get("content", "") for a in articles])
    sentiment_counts = Counter(item["sentiment_label"] for item in sentiments)

    sentiment_docs = [
        sentiment_document(
            article_id=article_id,
            session_id=session_id,
            sentiment_label=sentiment.get("sentiment_label", "neutral"),
            confidence_score=float(sentiment.get("confidence_score", 0.0)),
        )
        for article_id, sentiment in zip(article_ids, sentiments, strict=False)
    ]

    if sentiment_docs:
        await db.sentiment_results.insert_many(sentiment_docs)

    avg_confidence = 0.0
    if sentiments:
        avg_confidence = sum(s.get("confidence_score", 0.0) for s in sentiments) / len(sentiments)

    source_counts = Counter(a.get("source", "Unknown") for a in articles)
    ml_profile = sentiment_service.get_ai_ml_profile()

    summary = {
        "status": "completed",
        "total_articles": len(articles),
        "positive_count": sentiment_counts.get("positive", 0),
        "negative_count": sentiment_counts.get("negative", 0),
        "neutral_count": sentiment_counts.get("neutral", 0),
        "average_confidence": round(avg_confidence, 4),
        "top_sources": dict(source_counts.most_common(8)),
        "ai_ml_enabled": bool(ml_profile.get("ai_ml_enabled", True)),
        "ml_model_name": str(ml_profile.get("model_name", "")),
        "ml_framework": str(ml_profile.get("framework", "transformers")),
        "ml_task": str(ml_profile.get("task", "sentiment-analysis")),
    }

    await db.analysis_sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": summary},
    )

    logger.info("analysis_completed", session_id=session_id, total_articles=len(articles))

    return {
        "session_id": session_id,
        "query": query,
        **summary,
    }
