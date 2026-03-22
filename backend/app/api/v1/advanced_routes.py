import asyncio
import base64
import hashlib
import hmac
import json
import re
import statistics
from datetime import UTC, datetime, timedelta
from time import time
from typing import Any

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, WebSocket, WebSocketDisconnect
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.core.database import get_database
from app.core.logging import get_logger
from app.models.analysis_model import analysis_session_document
from app.services.container import ServiceContainer
from app.utils.keyword_extractor import extract_keywords_from_texts
from app.workers.analysis_worker import run_analysis_pipeline

router = APIRouter(tags=["advanced"])
logger = get_logger(__name__)
settings = get_settings()


def get_services(request: Request) -> ServiceContainer:
    return request.app.state.services


class LoginRequest(BaseModel):
    username: str
    password: str


class WatchlistCreateRequest(BaseModel):
    keyword: str = Field(min_length=2, max_length=120)
    interval_minutes: int = Field(default=30, ge=5, le=720)
    enabled: bool = True


class AlertRuleCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    metric: str = Field(default="negative_ratio", pattern="^(negative_ratio|volume_spike|polarity_shift)$")
    threshold: float = Field(default=0.35, ge=0, le=10)
    enabled: bool = True


class CompareRequest(BaseModel):
    keywords: list[str] = Field(min_length=2, max_length=6)


def _json_dumps(data: dict[str, Any]) -> str:
    return json.dumps(data, separators=(",", ":"), sort_keys=True)


def _sign_payload(payload: dict[str, Any]) -> str:
    payload_json = _json_dumps(payload).encode("utf-8")
    payload_b64 = base64.urlsafe_b64encode(payload_json).decode("utf-8").rstrip("=")
    signature = hmac.new(
        settings.auth_secret.encode("utf-8"),
        payload_b64.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    signature_b64 = base64.urlsafe_b64encode(signature).decode("utf-8").rstrip("=")
    return f"{payload_b64}.{signature_b64}"


def _decode_token(token: str) -> dict[str, Any]:
    try:
        payload_b64, signature_b64 = token.split(".", 1)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Invalid token format") from exc

    expected_sig = hmac.new(
        settings.auth_secret.encode("utf-8"),
        payload_b64.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    expected_sig_b64 = base64.urlsafe_b64encode(expected_sig).decode("utf-8").rstrip("=")

    if not hmac.compare_digest(signature_b64, expected_sig_b64):
        raise HTTPException(status_code=401, detail="Invalid token signature")

    pad = "=" * (-len(payload_b64) % 4)
    payload_raw = base64.urlsafe_b64decode((payload_b64 + pad).encode("utf-8"))
    payload = json.loads(payload_raw.decode("utf-8"))

    if float(payload.get("exp", 0)) < time():
        raise HTTPException(status_code=401, detail="Token expired")

    return payload


def _extract_bearer_token(request: Request) -> str:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    return auth_header.replace("Bearer ", "", 1).strip()


async def _compute_rule_signal(
    db: AsyncIOMotorDatabase,
    metric: str,
    threshold: float,
) -> dict[str, Any]:
    window_start = datetime.now(UTC) - timedelta(days=7)

    articles: list[dict[str, Any]] = []
    sentiments: list[dict[str, Any]] = []

    async for article in db.articles.find({"created_at": {"$gte": window_start}}).sort("created_at", -1).limit(1200):
        articles.append(article)

    article_ids = [str(item["_id"]) for item in articles]
    if article_ids:
        async for sentiment in db.sentiment_results.find({"article_id": {"$in": article_ids}}):
            sentiments.append(sentiment)

    total = max(len(sentiments), 1)
    negative = sum(1 for s in sentiments if s.get("sentiment_label") == "negative")
    positive = sum(1 for s in sentiments if s.get("sentiment_label") == "positive")

    negative_ratio = negative / total

    day_map: dict[str, int] = {}
    for article in articles:
        created_at = article.get("created_at")
        if not created_at:
            continue
        day_key = created_at.strftime("%Y-%m-%d")
        day_map[day_key] = day_map.get(day_key, 0) + 1

    day_values = list(day_map.values())
    avg_volume = statistics.mean(day_values) if day_values else 0
    latest_volume = day_values[-1] if day_values else 0
    volume_spike = (latest_volume / avg_volume) if avg_volume > 0 else 0

    polarity_shift = abs(positive - negative) / total

    value_map = {
        "negative_ratio": negative_ratio,
        "volume_spike": volume_spike,
        "polarity_shift": polarity_shift,
    }
    value = value_map[metric]

    return {
        "metric": metric,
        "threshold": threshold,
        "value": round(float(value), 4),
        "triggered": value >= threshold,
        "sample_size": len(sentiments),
    }


async def _run_single_watchlist_job(
    db: AsyncIOMotorDatabase,
    services: ServiceContainer,
    watch_item: dict[str, Any],
) -> dict[str, Any]:
    keyword = str(watch_item.get("keyword", "")).strip()
    if not keyword:
        return {"keyword": "", "status": "skipped"}

    articles = await services.news_service.fetch_news(query=keyword, include_twitter=False)

    session_doc = analysis_session_document(query=keyword, total_articles=len(articles))
    insert_result = await db.analysis_sessions.insert_one(session_doc)
    session_id = str(insert_result.inserted_id)

    summary = await run_analysis_pipeline(
        db=db,
        session_id=session_id,
        query=keyword,
        articles=articles,
        sentiment_service=services.sentiment_service,
    )

    await db.watchlists.update_one(
        {"_id": watch_item["_id"]},
        {"$set": {"last_run_at": datetime.now(UTC), "last_session_id": session_id}},
    )

    return {
        "keyword": keyword,
        "status": "completed",
        "session_id": session_id,
        "negative_count": summary.get("negative_count", 0),
        "total_articles": summary.get("total_articles", 0),
    }


async def _watchlist_scheduler_loop(app: Any) -> None:
    interval_seconds = max(settings.scheduler_interval_seconds, 30)
    logger.info("watchlist_scheduler_started", interval_seconds=interval_seconds)

    while True:
        try:
            db = app.state.mongo_db
            services = app.state.services
            now = datetime.now(UTC)

            async for item in db.watchlists.find({"enabled": True}).limit(100):
                last_run_at = item.get("last_run_at")
                interval_minutes = int(item.get("interval_minutes", 30))

                should_run = False
                if not last_run_at:
                    should_run = True
                else:
                    should_run = now - last_run_at >= timedelta(minutes=interval_minutes)

                if should_run:
                    result = await _run_single_watchlist_job(db, services, item)
                    await db.alert_events.insert_one(
                        {
                            "event_type": "scheduled_analysis",
                            "keyword": result.get("keyword"),
                            "severity": "info",
                            "message": f"Scheduled analysis completed for {result.get('keyword', '')}.",
                            "created_at": datetime.now(UTC),
                            "payload": result,
                        }
                    )
        except asyncio.CancelledError:
            logger.info("watchlist_scheduler_cancelled")
            break
        except Exception as exc:  # noqa: BLE001
            logger.error("watchlist_scheduler_error", error=str(exc))

        await asyncio.sleep(interval_seconds)


@router.post("/auth/login")
async def auth_login(payload: LoginRequest):
    if payload.username != settings.demo_username or payload.password != settings.demo_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    expires_at = int(time() + settings.auth_token_ttl_seconds)
    token = _sign_payload({"sub": payload.username, "role": "analyst", "exp": expires_at})

    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": settings.auth_token_ttl_seconds,
        "role": "analyst",
    }


@router.get("/auth/me")
async def auth_me(request: Request):
    token = _extract_bearer_token(request)
    payload = _decode_token(token)
    return {
        "username": payload.get("sub", ""),
        "role": payload.get("role", "viewer"),
        "expires_at": payload.get("exp"),
    }


@router.get("/watchlist")
async def get_watchlist(db: AsyncIOMotorDatabase = Depends(get_database)):
    items: list[dict[str, Any]] = []
    async for doc in db.watchlists.find({}).sort("created_at", -1):
        items.append(
            {
                "watchlist_id": str(doc["_id"]),
                "keyword": doc.get("keyword", ""),
                "interval_minutes": doc.get("interval_minutes", 30),
                "enabled": doc.get("enabled", True),
                "last_run_at": doc.get("last_run_at"),
                "last_session_id": doc.get("last_session_id"),
            }
        )
    return {"items": items}


@router.post("/watchlist")
async def create_watchlist_item(payload: WatchlistCreateRequest, db: AsyncIOMotorDatabase = Depends(get_database)):
    existing = await db.watchlists.find_one({"keyword": payload.keyword.lower()})
    if existing:
        raise HTTPException(status_code=409, detail="Keyword already in watchlist")

    doc = {
        "keyword": payload.keyword.lower(),
        "interval_minutes": payload.interval_minutes,
        "enabled": payload.enabled,
        "created_at": datetime.now(UTC),
        "last_run_at": None,
        "last_session_id": None,
    }
    insert_result = await db.watchlists.insert_one(doc)

    return {
        "watchlist_id": str(insert_result.inserted_id),
        "keyword": doc["keyword"],
        "interval_minutes": doc["interval_minutes"],
        "enabled": doc["enabled"],
    }


@router.delete("/watchlist/{watchlist_id}")
async def remove_watchlist_item(watchlist_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    if not ObjectId.is_valid(watchlist_id):
        raise HTTPException(status_code=400, detail="Invalid watchlist id")

    result = await db.watchlists.delete_one({"_id": ObjectId(watchlist_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Watchlist item not found")

    return {"removed": True, "watchlist_id": watchlist_id}


@router.post("/watchlist/run")
async def run_watchlist_now(
    services: ServiceContainer = Depends(get_services),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    results: list[dict[str, Any]] = []
    async for item in db.watchlists.find({"enabled": True}).limit(30):
        results.append(await _run_single_watchlist_job(db, services, item))

    return {"ran": len(results), "results": results}


@router.get("/alerts/rules")
async def get_alert_rules(db: AsyncIOMotorDatabase = Depends(get_database)):
    rules: list[dict[str, Any]] = []
    async for doc in db.alert_rules.find({}).sort("created_at", -1):
        rules.append(
            {
                "rule_id": str(doc["_id"]),
                "name": doc.get("name", ""),
                "metric": doc.get("metric", "negative_ratio"),
                "threshold": float(doc.get("threshold", 0.35)),
                "enabled": bool(doc.get("enabled", True)),
            }
        )
    return {"items": rules}


@router.post("/alerts/rules")
async def create_alert_rule(payload: AlertRuleCreateRequest, db: AsyncIOMotorDatabase = Depends(get_database)):
    doc = {
        "name": payload.name,
        "metric": payload.metric,
        "threshold": payload.threshold,
        "enabled": payload.enabled,
        "created_at": datetime.now(UTC),
    }
    insert_result = await db.alert_rules.insert_one(doc)

    return {
        "rule_id": str(insert_result.inserted_id),
        "name": payload.name,
        "metric": payload.metric,
        "threshold": payload.threshold,
        "enabled": payload.enabled,
    }


@router.post("/alerts/evaluate")
async def evaluate_alerts(db: AsyncIOMotorDatabase = Depends(get_database)):
    evaluations: list[dict[str, Any]] = []

    async for rule in db.alert_rules.find({"enabled": True}).limit(40):
        signal = await _compute_rule_signal(
            db=db,
            metric=rule.get("metric", "negative_ratio"),
            threshold=float(rule.get("threshold", 0.35)),
        )
        evaluations.append(
            {
                "rule_id": str(rule["_id"]),
                "name": rule.get("name", ""),
                **signal,
            }
        )

        if signal["triggered"]:
            await db.alert_events.insert_one(
                {
                    "event_type": "alert_triggered",
                    "severity": "warning",
                    "message": f"Rule '{rule.get('name', '')}' triggered.",
                    "created_at": datetime.now(UTC),
                    "payload": {
                        "rule_id": str(rule["_id"]),
                        "metric": signal["metric"],
                        "value": signal["value"],
                        "threshold": signal["threshold"],
                    },
                }
            )

    return {"evaluations": evaluations}


@router.get("/alerts/events")
async def get_alert_events(limit: int = 30, db: AsyncIOMotorDatabase = Depends(get_database)):
    items: list[dict[str, Any]] = []
    async for event in db.alert_events.find({}).sort("created_at", -1).limit(min(max(limit, 1), 100)):
        items.append(
            {
                "event_id": str(event["_id"]),
                "event_type": event.get("event_type", "info"),
                "severity": event.get("severity", "info"),
                "message": event.get("message", ""),
                "created_at": event.get("created_at"),
                "payload": event.get("payload", {}),
            }
        )
    return {"items": items}


@router.post("/compare")
async def compare_keywords(
    payload: CompareRequest,
    services: ServiceContainer = Depends(get_services),
):
    results: list[dict[str, Any]] = []

    for raw_keyword in payload.keywords:
        keyword = raw_keyword.strip()
        if len(keyword) < 2:
            continue

        articles = await services.news_service.fetch_news(query=keyword, include_twitter=False, page_size=20)
        sentiments = services.sentiment_service.analyze_batch([item.get("content", "") for item in articles])

        positive = sum(1 for s in sentiments if s.get("sentiment_label") == "positive")
        negative = sum(1 for s in sentiments if s.get("sentiment_label") == "negative")
        total = len(sentiments)
        score = round(((positive - negative) / max(total, 1)) * 100, 2)

        results.append(
            {
                "keyword": keyword,
                "total_articles": len(articles),
                "positive": positive,
                "negative": negative,
                "neutral": max(total - positive - negative, 0),
                "score": score,
            }
        )

    return {"items": results}


@router.get("/source-reliability")
async def source_reliability(days: int = 30, db: AsyncIOMotorDatabase = Depends(get_database)):
    window_start = datetime.now(UTC) - timedelta(days=max(1, min(days, 90)))

    article_map: dict[str, str] = {}
    async for article in db.articles.find({"created_at": {"$gte": window_start}}).limit(3000):
        article_map[str(article["_id"])] = article.get("source", "Unknown")

    if not article_map:
        return {"items": []}

    score_map: dict[str, dict[str, int]] = {}
    async for sentiment in db.sentiment_results.find({"article_id": {"$in": list(article_map.keys())}}):
        source = article_map.get(sentiment.get("article_id", ""), "Unknown")
        existing = score_map.setdefault(source, {"positive": 0, "negative": 0, "neutral": 0, "total": 0})
        label = sentiment.get("sentiment_label", "neutral")
        if label not in existing:
            label = "neutral"
        existing[label] += 1
        existing["total"] += 1

    rows: list[dict[str, Any]] = []
    for source, counts in score_map.items():
        total = max(counts["total"], 1)
        polarity_score = (counts["positive"] - counts["negative"]) / total
        volume_bonus = min(counts["total"], 40) / 2
        reliability = max(1, min(100, round(50 + polarity_score * 40 + volume_bonus)))

        rows.append(
            {
                "source": source,
                "total": counts["total"],
                "positive": counts["positive"],
                "negative": counts["negative"],
                "neutral": counts["neutral"],
                "reliability_score": reliability,
                "badge": "high" if reliability >= 75 else "medium" if reliability >= 50 else "low",
            }
        )

    rows.sort(key=lambda item: item["reliability_score"], reverse=True)
    return {"items": rows[:12]}


@router.get("/entities")
async def entities(session_id: str | None = None, db: AsyncIOMotorDatabase = Depends(get_database)):
    filter_query: dict[str, Any] = {}
    if session_id:
        if not ObjectId.is_valid(session_id):
            raise HTTPException(status_code=400, detail="Invalid session id")
        filter_query["session_id"] = session_id

    pattern = re.compile(r"\b[A-Z][a-zA-Z]{2,}\b")
    entity_map: dict[str, dict[str, int]] = {}

    async for article in db.articles.find(filter_query).sort("created_at", -1).limit(1000):
        title = article.get("title", "")
        for token in pattern.findall(title):
            slot = entity_map.setdefault(token, {"mentions": 0})
            slot["mentions"] += 1

    rows = [
        {"entity": entity, "mentions": values["mentions"]}
        for entity, values in entity_map.items()
        if values["mentions"] >= 2
    ]
    rows.sort(key=lambda item: item["mentions"], reverse=True)
    return {"items": rows[:20]}


@router.get("/topic-clusters")
async def topic_clusters(days: int = 14, db: AsyncIOMotorDatabase = Depends(get_database)):
    window_start = datetime.now(UTC) - timedelta(days=max(1, min(days, 90)))

    titles: list[str] = []
    async for article in db.articles.find({"created_at": {"$gte": window_start}}).limit(1200):
        title = str(article.get("title", "")).strip()
        if title:
            titles.append(title)

    if not titles:
        return {"items": []}

    keywords = extract_keywords_from_texts(titles, max_keywords=12)
    clusters: list[dict[str, Any]] = []

    for keyword, _ in keywords.items():
        examples = [title for title in titles if keyword in title.lower()][:3]
        if not examples:
            continue
        clusters.append(
            {
                "cluster": keyword,
                "size": len([title for title in titles if keyword in title.lower()]),
                "examples": examples,
            }
        )

    clusters.sort(key=lambda item: item["size"], reverse=True)
    return {"items": clusters[:10]}


@router.get("/anomalies")
async def anomalies(days: int = 30, db: AsyncIOMotorDatabase = Depends(get_database)):
    window_start = datetime.now(UTC) - timedelta(days=max(3, min(days, 90)))

    day_count_map: dict[str, int] = {}
    async for article in db.articles.find({"created_at": {"$gte": window_start}}):
        created_at = article.get("created_at")
        if not created_at:
            continue
        day_key = created_at.strftime("%Y-%m-%d")
        day_count_map[day_key] = day_count_map.get(day_key, 0) + 1

    day_items = sorted(day_count_map.items(), key=lambda item: item[0])
    counts = [item[1] for item in day_items]
    if not counts:
        return {"items": []}

    mean_value = statistics.mean(counts)
    std_dev = statistics.pstdev(counts) if len(counts) > 1 else 0
    threshold = mean_value + 2 * std_dev

    rows: list[dict[str, Any]] = []
    for day, count in day_items:
        z = (count - mean_value) / std_dev if std_dev > 0 else 0
        if count >= threshold or abs(z) >= 2:
            rows.append(
                {
                    "date": day,
                    "article_count": count,
                    "z_score": round(float(z), 2),
                    "severity": "high" if abs(z) >= 3 else "medium",
                }
            )

    return {"items": rows}


@router.get("/reports/session/{session_id}")
async def build_session_report(session_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    if not ObjectId.is_valid(session_id):
        raise HTTPException(status_code=400, detail="Invalid session id")

    session = await db.analysis_sessions.find_one({"_id": ObjectId(session_id)})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    article_count = await db.articles.count_documents({"session_id": session_id})

    report_markdown = "\n".join(
        [
            "# Session Report",
            "",
            f"Session ID: {session_id}",
            f"Keyword: {session.get('query', '')}",
            f"Created At: {session.get('created_at')}",
            "",
            "## Summary",
            f"- Total Articles: {session.get('total_articles', 0)}",
            f"- Positive: {session.get('positive_count', 0)}",
            f"- Negative: {session.get('negative_count', 0)}",
            f"- Neutral: {session.get('neutral_count', 0)}",
            f"- Average Confidence: {session.get('average_confidence', 0.0)}",
            "",
            "## Source Distribution",
            json.dumps(session.get("top_sources", {}), indent=2),
            "",
            "## Notes",
            f"Analyzed articles in DB for this session: {article_count}",
        ]
    )

    return {
        "session_id": session_id,
        "report_markdown": report_markdown,
        "report_html": report_markdown.replace("\n", "<br/>") ,
    }


@router.get("/metrics")
async def metrics(request: Request, db: AsyncIOMotorDatabase = Depends(get_database)):
    started_at: datetime = request.app.state.started_at
    uptime_seconds = int((datetime.now(UTC) - started_at).total_seconds())

    total_sessions = await db.analysis_sessions.count_documents({})
    total_articles = await db.articles.count_documents({})
    total_alerts = await db.alert_events.count_documents({})
    total_watchlist = await db.watchlists.count_documents({})

    return {
        "uptime_seconds": uptime_seconds,
        "total_sessions": total_sessions,
        "total_articles": total_articles,
        "total_alert_events": total_alerts,
        "total_watchlist_items": total_watchlist,
        "scheduler_interval_seconds": settings.scheduler_interval_seconds,
    }


@router.websocket("/ws/live")
async def ws_live(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            db = websocket.app.state.mongo_db
            total_sessions = await db.analysis_sessions.count_documents({})
            total_articles = await db.articles.count_documents({})
            total_alerts = await db.alert_events.count_documents({})
            await websocket.send_json(
                {
                    "ts": datetime.now(UTC).isoformat(),
                    "total_sessions": total_sessions,
                    "total_articles": total_articles,
                    "total_alert_events": total_alerts,
                }
            )
            await asyncio.sleep(4)
    except WebSocketDisconnect:
        logger.info("live_ws_disconnected")


def attach_scheduler(app: Any) -> None:
    if not settings.scheduler_enabled:
        logger.info("watchlist_scheduler_disabled")
        app.state.scheduler_task = None
        return

    app.state.scheduler_task = asyncio.create_task(_watchlist_scheduler_loop(app))


async def shutdown_scheduler(app: Any) -> None:
    task = getattr(app.state, "scheduler_task", None)
    if task is None:
        return

    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
