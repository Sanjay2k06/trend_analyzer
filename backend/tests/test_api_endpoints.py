from types import SimpleNamespace

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.v1.health_routes import router as health_router


def test_health_endpoint_reports_ok(monkeypatch):
    async def fake_check_dependencies():
        return {
            "mongodb": {"ok": True},
            "redis": {"ok": True},
        }

    monkeypatch.setattr("app.api.v1.health_routes.check_dependencies", fake_check_dependencies)

    app = FastAPI()
    app.state.services = SimpleNamespace(sentiment_service=SimpleNamespace(is_model_loaded=True))
    app.include_router(health_router)

    client = TestClient(app)
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["dependencies"]["ai_model"]["ok"] is True
