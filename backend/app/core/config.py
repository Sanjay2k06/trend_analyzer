from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = Field(default="AI/ML News Intelligence Platform API", alias="APP_NAME")
    environment: Literal["development", "staging", "production"] = Field(
        default="development", alias="ENVIRONMENT"
    )
    api_prefix: str = Field(default="/api", alias="API_PREFIX")
    host: str = Field(default="0.0.0.0", alias="HOST")
    port: int = Field(default=8000, alias="PORT")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")
    app_version: str = Field(default="1.1.0", alias="APP_VERSION")

    mongodb_uri: str = Field(default="mongodb://localhost:27017", alias="MONGODB_URI")
    mongodb_db: str = Field(default="ai_news_intelligence", alias="MONGODB_DB")

    redis_uri: str = Field(default="redis://localhost:6379/0", alias="REDIS_URI")
    cache_ttl_seconds: int = Field(default=300, alias="CACHE_TTL_SECONDS")

    news_api_key: str = Field(default="", alias="NEWS_API_KEY")
    news_api_url: str = Field(default="https://newsapi.org/v2/everything", alias="NEWS_API_URL")
    news_language: str = Field(default="en", alias="NEWS_LANGUAGE")
    news_page_size: int = Field(default=50, alias="NEWS_PAGE_SIZE")

    google_api_key: str = Field(default="", alias="GOOGLE_API_KEY")

    twitter_bearer_token: str = Field(default="", alias="TWITTER_BEARER_TOKEN")
    twitter_api_url: str = Field(
        default="https://api.twitter.com/2/tweets/search/recent", alias="TWITTER_API_URL"
    )
    twitter_max_results: int = Field(default=20, alias="TWITTER_MAX_RESULTS")

    hf_model_name: str = Field(
        default="cardiffnlp/twitter-roberta-base-sentiment-latest", alias="HF_MODEL_NAME"
    )

    external_timeout_seconds: float = Field(default=20.0, alias="EXTERNAL_TIMEOUT_SECONDS")
    external_max_retries: int = Field(default=2, alias="EXTERNAL_MAX_RETRIES")

    rate_limit: str = Field(default="60/minute", alias="RATE_LIMIT")
    frontend_origin: str = Field(default="http://localhost:3000", alias="FRONTEND_ORIGIN")

    auth_secret: str = Field(default="change-this-secret", alias="AUTH_SECRET")
    auth_token_ttl_seconds: int = Field(default=86400, alias="AUTH_TOKEN_TTL_SECONDS")
    demo_username: str = Field(default="analyst", alias="DEMO_USERNAME")
    demo_password: str = Field(default="analyst123", alias="DEMO_PASSWORD")

    scheduler_enabled: bool = Field(default=True, alias="SCHEDULER_ENABLED")
    scheduler_interval_seconds: int = Field(default=120, alias="SCHEDULER_INTERVAL_SECONDS")


@lru_cache
def get_settings() -> Settings:
    return Settings()
