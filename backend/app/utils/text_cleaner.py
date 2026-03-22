import re

WHITESPACE_PATTERN = re.compile(r"\s+")


def clean_text(value: str | None) -> str:
    if not value:
        return ""
    normalized = WHITESPACE_PATTERN.sub(" ", value.strip())
    return normalized.replace("\x00", "")
