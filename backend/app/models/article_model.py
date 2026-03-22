from datetime import UTC, datetime
from typing import Any


def article_document(payload: dict[str, Any]) -> dict[str, Any]:
    return {
        "session_id": payload.get("session_id", ""),
        "title": payload.get("title", ""),
        "source": payload.get("source", "Unknown"),
        "source_type": payload.get("source_type", "news"),
        "content": payload.get("content", ""),
        "url": payload.get("url", ""),
        "published_at": payload.get("published_at"),
        "created_at": datetime.now(UTC),
    }
