from datetime import UTC, datetime

import httpx

from app.core.config import get_settings
from app.core.logging import get_logger
from app.utils.text_cleaner import clean_text

logger = get_logger(__name__)


class TwitterService:
    def __init__(self) -> None:
        self.settings = get_settings()

    async def fetch_recent_posts(self, query: str) -> list[dict]:
        if not self.settings.twitter_bearer_token:
            return []

        params = {
            "query": f"{query} -is:retweet lang:en",
            "max_results": min(self.settings.twitter_max_results, 100),
            "tweet.fields": "created_at",
        }
        headers = {"Authorization": f"Bearer {self.settings.twitter_bearer_token}"}

        try:
            async with httpx.AsyncClient(timeout=self.settings.external_timeout_seconds) as client:
                response = await client.get(self.settings.twitter_api_url, params=params, headers=headers)

            if response.status_code >= 400:
                logger.warning("twitter_api_failed", status_code=response.status_code)
                return []

            payload = response.json()
            tweets = payload.get("data", [])
            return [self._tweet_to_article(query, tweet) for tweet in tweets]
        except Exception as exc:  # noqa: BLE001
            logger.warning("twitter_api_exception", error=str(exc))
            return []

    def _tweet_to_article(self, query: str, tweet: dict) -> dict:
        published_raw = tweet.get("created_at")
        published_at = None
        if published_raw:
            try:
                published_at = datetime.fromisoformat(published_raw.replace("Z", "+00:00"))
            except ValueError:
                published_at = datetime.now(UTC)

        tweet_id = tweet.get("id", "")
        text = clean_text(tweet.get("text"))

        return {
            "title": f"X Signal: {query}",
            "source": "Twitter/X",
            "content": text,
            "url": f"https://twitter.com/i/web/status/{tweet_id}" if tweet_id else "",
            "published_at": published_at,
            "source_type": "twitter",
        }
