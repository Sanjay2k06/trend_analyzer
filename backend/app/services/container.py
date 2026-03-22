from dataclasses import dataclass

from app.services.news_service import NewsService
from app.services.sentiment_service import SentimentService
from app.services.trend_service import TrendService


@dataclass
class ServiceContainer:
    news_service: NewsService
    sentiment_service: SentimentService
    trend_service: TrendService


def build_service_container() -> ServiceContainer:
    return ServiceContainer(
        news_service=NewsService(),
        sentiment_service=SentimentService(),
        trend_service=TrendService(),
    )
