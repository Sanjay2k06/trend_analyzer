from app.services.news_service import NewsService


def test_clean_article_normalizes_payload():
    service = NewsService()

    raw = {
        "title": "  AI Boom  ",
        "source": {"name": " TechCrunch "},
        "content": "  Market sentiment remains strong.  ",
        "url": "https://example.com/article",
        "publishedAt": "2026-03-07T12:00:00Z",
    }

    cleaned = service.clean_article(raw)

    assert cleaned["title"] == "AI Boom"
    assert cleaned["source"] == "TechCrunch"
    assert cleaned["content"] == "Market sentiment remains strong."
    assert cleaned["url"] == "https://example.com/article"
    assert cleaned["published_at"] is not None
