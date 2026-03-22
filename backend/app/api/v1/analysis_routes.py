from collections import Counter
from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.models.analysis_model import analysis_session_document
from app.schemas.analysis_schema import (
    AiMlProfileResponse,
    AnalyzedArticleItem,
    AnalyzedArticlesResponse,
    AnalyzeQueuedResponse,
    AnalyzeRequest,
    AnalyzeSummaryResponse,
    OverviewResponse,
    SessionHistoryItem,
    SessionHistoryResponse,
)
from app.services.container import ServiceContainer
from app.workers.analysis_worker import run_analysis_pipeline

router = APIRouter(tags=["analysis"])


def get_services(request: Request) -> ServiceContainer:
    return request.app.state.services


@router.get("/ai-ml/profile", response_model=AiMlProfileResponse)
async def get_ai_ml_profile(services: ServiceContainer = Depends(get_services)) -> AiMlProfileResponse:
    return AiMlProfileResponse(**services.sentiment_service.get_ai_ml_profile())


@router.post("/analyze", response_model=AnalyzeQueuedResponse | AnalyzeSummaryResponse)
async def run_analysis(
    payload: AnalyzeRequest,
    background_tasks: BackgroundTasks,
    services: ServiceContainer = Depends(get_services),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    articles = await services.news_service.fetch_news(
        query=payload.keyword,
        include_twitter=payload.include_twitter,
        from_date=payload.from_date,
        to_date=payload.to_date,
    )

    session_doc = analysis_session_document(query=payload.keyword, total_articles=len(articles))
    insert_result = await db.analysis_sessions.insert_one(session_doc)
    session_id = str(insert_result.inserted_id)

    if payload.run_in_background:
        background_tasks.add_task(
            run_analysis_pipeline,
            db,
            session_id,
            payload.keyword,
            articles,
            services.sentiment_service,
        )
        return AnalyzeQueuedResponse(
            session_id=session_id,
            status="queued",
            total_articles=len(articles),
        )

    result = await run_analysis_pipeline(
        db=db,
        session_id=session_id,
        query=payload.keyword,
        articles=articles,
        sentiment_service=services.sentiment_service,
    )
    return AnalyzeSummaryResponse(**result)


@router.get("/history", response_model=SessionHistoryResponse)
async def get_history(
    page: int = 1,
    page_size: int = 20,
    db: AsyncIOMotorDatabase = Depends(get_database),
) -> SessionHistoryResponse:
    sessions: list[SessionHistoryItem] = []

    skip = max(page - 1, 0) * min(page_size, 100)
    limit = min(page_size, 100)

    cursor = db.analysis_sessions.find({}).sort("created_at", -1).skip(skip).limit(limit)
    async for session in cursor:
        sessions.append(
            SessionHistoryItem(
                session_id=str(session["_id"]),
                query=session.get("query", ""),
                total_articles=session.get("total_articles", 0),
                positive_count=session.get("positive_count", 0),
                negative_count=session.get("negative_count", 0),
                neutral_count=session.get("neutral_count", 0),
                status=session.get("status", "processing"),
                created_at=session.get("created_at", datetime.now()),
            )
        )

    return SessionHistoryResponse(sessions=sessions)


@router.get("/history/{session_id}", response_model=AnalyzeSummaryResponse)
async def get_history_item(
    session_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database),
) -> AnalyzeSummaryResponse:
    if not ObjectId.is_valid(session_id):
        raise HTTPException(status_code=400, detail="Invalid session_id")

    session = await db.analysis_sessions.find_one({"_id": ObjectId(session_id)})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return AnalyzeSummaryResponse(
        session_id=session_id,
        query=session.get("query", ""),
        total_articles=session.get("total_articles", 0),
        positive_count=session.get("positive_count", 0),
        negative_count=session.get("negative_count", 0),
        neutral_count=session.get("neutral_count", 0),
        average_confidence=float(session.get("average_confidence", 0.0)),
        top_sources=session.get("top_sources", {}),
        status=session.get("status", "processing"),
        ai_ml_enabled=bool(session.get("ai_ml_enabled", True)),
        ml_model_name=str(session.get("ml_model_name", "")),
        ml_framework=str(session.get("ml_framework", "transformers")),
        ml_task=str(session.get("ml_task", "sentiment-analysis")),
    )


@router.get("/history/{session_id}/articles", response_model=AnalyzedArticlesResponse)
async def get_session_articles(
    session_id: str,
    page: int = 1,
    page_size: int = 20,
    sentiment: str | None = None,
    db: AsyncIOMotorDatabase = Depends(get_database),
) -> AnalyzedArticlesResponse:
    if not ObjectId.is_valid(session_id):
        raise HTTPException(status_code=400, detail="Invalid session_id")

    if sentiment and sentiment not in {"positive", "negative", "neutral"}:
        raise HTTPException(status_code=400, detail="Invalid sentiment filter")

    sentiment_filter: dict = {"session_id": session_id}
    if sentiment:
        sentiment_filter["sentiment_label"] = sentiment

    sentiment_map: dict[str, dict] = {}
    async for result in db.sentiment_results.find(sentiment_filter):
        sentiment_map[result["article_id"]] = result

    article_ids = list(sentiment_map.keys())
    total = len(article_ids)

    skip = max(page - 1, 0) * min(page_size, 100)
    limit = min(page_size, 100)
    paginated_article_ids = article_ids[skip : skip + limit]

    items: list[AnalyzedArticleItem] = []
    if paginated_article_ids:
        async for article in db.articles.find({"_id": {"$in": [ObjectId(i) for i in paginated_article_ids]}}):
            article_id = str(article["_id"])
            sentiment_doc = sentiment_map.get(article_id)
            if not sentiment_doc:
                continue
            items.append(
                AnalyzedArticleItem(
                    article_id=article_id,
                    session_id=session_id,
                    title=article.get("title", ""),
                    source=article.get("source", "Unknown"),
                    url=article.get("url", ""),
                    published_at=article.get("published_at"),
                    sentiment_label=sentiment_doc.get("sentiment_label", "neutral"),
                    confidence_score=float(sentiment_doc.get("confidence_score", 0.0)),
                    content=article.get("content", ""),
                )
            )

    items.sort(key=lambda x: x.published_at or datetime.min, reverse=True)

    return AnalyzedArticlesResponse(total=total, page=page, page_size=limit, items=items)


@router.get("/overview", response_model=OverviewResponse)
async def get_overview(db: AsyncIOMotorDatabase = Depends(get_database)) -> OverviewResponse:
    total_sessions = await db.analysis_sessions.count_documents({})
    total_articles = await db.articles.count_documents({})

    sentiment_distribution = {"positive": 0, "negative": 0, "neutral": 0}
    async for row in db.sentiment_results.aggregate(
        [{"$group": {"_id": "$sentiment_label", "count": {"$sum": 1}}}]
    ):
        sentiment_distribution[row["_id"]] = int(row["count"])

    keyword_counter: Counter = Counter()
    async for session in db.analysis_sessions.find({}).sort("created_at", -1).limit(200):
        query = str(session.get("query", "")).strip().lower()
        if query:
            keyword_counter[query] += 1

    return OverviewResponse(
        total_sessions=total_sessions,
        total_articles=total_articles,
        sentiment_distribution=sentiment_distribution,
        top_keywords=dict(keyword_counter.most_common(10)),
    )
