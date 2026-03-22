from collections import Counter

from app.utils.keyword_extractor import extract_keywords_from_texts


class TrendService:
    def extract_keywords(self, articles: list[dict]) -> dict[str, int]:
        corpus = [f"{a.get('title', '')} {a.get('content', '')}" for a in articles]
        return extract_keywords_from_texts(corpus)

    def calculate_trends(self, articles: list[dict], sentiments: list[dict]) -> dict:
        keywords = self.extract_keywords(articles)
        sentiment_counts = Counter(item["sentiment_label"] for item in sentiments)
        return {
            "trending_keywords": keywords,
            "sentiment_distribution": {
                "positive": sentiment_counts.get("positive", 0),
                "negative": sentiment_counts.get("negative", 0),
                "neutral": sentiment_counts.get("neutral", 0),
            },
        }
