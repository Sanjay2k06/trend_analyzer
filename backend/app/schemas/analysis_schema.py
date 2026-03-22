from datetime import datetime

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    keyword: str = Field(min_length=2, max_length=120)
    run_in_background: bool = True
    include_twitter: bool = True
    from_date: str | None = None
    to_date: str | None = None


class AnalyzeQueuedResponse(BaseModel):
    session_id: str
    status: str
    total_articles: int


class AnalyzeSummaryResponse(BaseModel):
    session_id: str
    query: str
    total_articles: int
    positive_count: int
    negative_count: int
    neutral_count: int
    average_confidence: float = 0.0
    top_sources: dict[str, int] = Field(default_factory=dict)
    status: str
    ai_ml_enabled: bool = True
    ml_model_name: str = ""
    ml_framework: str = "transformers"
    ml_task: str = "sentiment-analysis"


class AiMlProfileResponse(BaseModel):
    ai_ml_enabled: bool
    task: str
    framework: str
    backend: str
    model_name: str
    model_loaded: bool


class SessionHistoryItem(BaseModel):
    session_id: str
    query: str
    total_articles: int
    positive_count: int
    negative_count: int
    neutral_count: int
    status: str
    created_at: datetime


class SessionHistoryResponse(BaseModel):
    sessions: list[SessionHistoryItem]


class AnalyzedArticleItem(BaseModel):
    article_id: str
    session_id: str
    title: str
    source: str
    url: str
    published_at: datetime | None = None
    sentiment_label: str
    confidence_score: float
    content: str


class AnalyzedArticlesResponse(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[AnalyzedArticleItem]


class OverviewResponse(BaseModel):
    total_sessions: int
    total_articles: int
    sentiment_distribution: dict[str, int]
    top_keywords: dict[str, int]
