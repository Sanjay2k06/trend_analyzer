from collections import Counter

STOPWORDS = {
    "the",
    "is",
    "at",
    "which",
    "on",
    "for",
    "to",
    "a",
    "an",
    "in",
    "with",
    "by",
    "of",
    "and",
    "from",
    "that",
    "this",
    "it",
}


def extract_keywords_from_texts(texts: list[str], max_keywords: int = 15) -> dict[str, int]:
    tokens: list[str] = []

    for text in texts:
        for token in text.lower().split():
            cleaned = "".join(ch for ch in token if ch.isalnum())
            if len(cleaned) > 2 and cleaned not in STOPWORDS:
                tokens.append(cleaned)

    counts = Counter(tokens)
    return dict(counts.most_common(max_keywords))
