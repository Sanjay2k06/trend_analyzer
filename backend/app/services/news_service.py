from datetime import datetime
import asyncio

import httpx

from app.core.config import get_settings
from app.core.exceptions import ExternalAPIError
from app.core.logging import get_logger
from app.services.twitter_service import TwitterService
from app.utils.text_cleaner import clean_text

logger = get_logger(__name__)


class NewsService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.twitter_service = TwitterService()

    async def fetch_news(
        self,
        query: str,
        page_size: int | None = None,
        include_twitter: bool = False,
        from_date: str | None = None,
        to_date: str | None = None,
    ) -> list[dict]:
        params = {
            "q": query,
            "apiKey": self.settings.news_api_key,
            "language": self.settings.news_language,
            "sortBy": "publishedAt",
            "pageSize": page_size or self.settings.news_page_size,
        }
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date

        logger.info("news_api_request", query=query)

        response = await self._fetch_with_retries(self.settings.news_api_url, params=params)

        if response.status_code >= 400:
            raise ExternalAPIError(
                message=f"News API request failed ({response.status_code})",
                status_code=502,
            )

        data = response.json()
        if data.get("status") != "ok":
            raise ExternalAPIError(message="News API returned non-ok status", status_code=502)

        articles = [self.clean_article(article) for article in data.get("articles", [])]

        if include_twitter:
            articles.extend(await self.twitter_service.fetch_recent_posts(query))

        return self._dedupe_articles(articles)

    async def _fetch_with_retries(self, url: str, params: dict) -> httpx.Response:
        retries = max(self.settings.external_max_retries, 0)
        last_exc: Exception | None = None

        for attempt in range(retries + 1):
            try:
                async with httpx.AsyncClient(timeout=self.settings.external_timeout_seconds) as client:
                    return await client.get(url, params=params)
            except Exception as exc:  # noqa: BLE001
                last_exc = exc
                if attempt < retries:
                    await asyncio.sleep(0.35 * (attempt + 1))

        raise ExternalAPIError(message=f"News API unavailable: {last_exc}", status_code=502)

    def _dedupe_articles(self, articles: list[dict]) -> list[dict]:
        seen: set[str] = set()
        deduped: list[dict] = []

        for article in articles:
            key = f"{article.get('url', '')}|{article.get('title', '')}".lower()
            if key in seen:
                continue
            seen.add(key)
            deduped.append(article)

        return deduped

    def clean_article(self, article: dict) -> dict:
        published_at_raw = article.get("publishedAt")
        published_at = None
        if published_at_raw:
            try:
                published_at = datetime.fromisoformat(published_at_raw.replace("Z", "+00:00"))
            except ValueError:
                published_at = None

        return {
            "title": clean_text(article.get("title")),
            "source": clean_text((article.get("source") or {}).get("name")) or "Unknown",
            "content": clean_text(article.get("content") or article.get("description") or ""),
            "url": article.get("url", ""),
            "published_at": published_at,
            "source_type": "news",
        }
