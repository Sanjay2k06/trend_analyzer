from datetime import UTC, datetime


def sentiment_document(
    article_id: str,
    session_id: str,
    sentiment_label: str,
    confidence_score: float,
) -> dict:
    return {
        "article_id": article_id,
        "session_id": session_id,
        "sentiment_label": sentiment_label,
        "confidence_score": confidence_score,
        "analyzed_at": datetime.now(UTC),
    }


def analysis_session_document(query: str, total_articles: int) -> dict:
    return {
        "query": query,
        "total_articles": total_articles,
        "positive_count": 0,
        "negative_count": 0,
        "neutral_count": 0,
        "average_confidence": 0.0,
        "top_sources": {},
        "status": "processing",
        "created_at": datetime.now(UTC),
    }
