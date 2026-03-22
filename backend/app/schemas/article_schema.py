from datetime import datetime

from pydantic import BaseModel, Field, HttpUrl


class ArticleResponse(BaseModel):
    title: str
    source: str
    content: str
    url: HttpUrl | str
    published_at: datetime | None = None
    source_type: str = "news"


class NewsFetchResponse(BaseModel):
    query: str
    total_articles: int = Field(ge=0)
    articles: list[ArticleResponse]
