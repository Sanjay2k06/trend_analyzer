from app.services.sentiment_service import SentimentService


class DummyClassifier:
    def __call__(self, inputs):
        if isinstance(inputs, list):
            return [{"label": "LABEL_2", "score": 0.91} for _ in inputs]
        return [{"label": "LABEL_2", "score": 0.91}]


def test_analyze_text_maps_labels(monkeypatch):
    service = SentimentService()
    service._classifier = DummyClassifier()

    result = service.analyze_text("AI stocks rally")

    assert result["sentiment_label"] == "positive"
    assert result["confidence_score"] == 0.91


def test_batch_inference_returns_parallel_results():
    service = SentimentService()
    service._classifier = DummyClassifier()

    results = service.analyze_batch(["A", "B", "C"])

    assert len(results) == 3
    assert all(item["sentiment_label"] == "positive" for item in results)
