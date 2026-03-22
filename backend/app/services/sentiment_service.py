import time

from transformers import pipeline

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)


class SentimentService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._classifier = None

    def load_model(self) -> None:
        if self._classifier is None:
            self._classifier = pipeline("sentiment-analysis", model=self.settings.hf_model_name)
            logger.info("sentiment_model_loaded", model=self.settings.hf_model_name)

    @property
    def is_model_loaded(self) -> bool:
        return self._classifier is not None

    def _normalize_label(self, raw_label: str) -> str:
        label = raw_label.lower()
        if "positive" in label or label.endswith("2"):
            return "positive"
        if "negative" in label or label.endswith("0"):
            return "negative"
        return "neutral"

    def analyze_text(self, text: str) -> dict:
        if not text:
            return {"sentiment_label": "neutral", "confidence_score": 0.0}

        self.load_model()

        start = time.perf_counter()
        result = self._classifier(text[:512])[0]
        elapsed_ms = (time.perf_counter() - start) * 1000

        logger.info("sentiment_inference", elapsed_ms=round(elapsed_ms, 2))

        return {
            "sentiment_label": self._normalize_label(result["label"]),
            "confidence_score": float(result["score"]),
        }

    def analyze_batch(self, texts: list[str]) -> list[dict]:
        if not texts:
            return []

        self.load_model()

        prepared = [text[:512] if text else "" for text in texts]
        start = time.perf_counter()
        results = self._classifier(prepared)
        elapsed_ms = (time.perf_counter() - start) * 1000

        logger.info("sentiment_batch_inference", elapsed_ms=round(elapsed_ms, 2), batch_size=len(texts))

        normalized: list[dict] = []
        for item in results:
            normalized.append(
                {
                    "sentiment_label": self._normalize_label(item["label"]),
                    "confidence_score": float(item["score"]),
                }
            )
        return normalized

    def get_ai_ml_profile(self) -> dict:
        return {
            "ai_ml_enabled": True,
            "task": "sentiment-analysis",
            "framework": "transformers",
            "backend": "pytorch",
            "model_name": self.settings.hf_model_name,
            "model_loaded": self.is_model_loaded,
        }
