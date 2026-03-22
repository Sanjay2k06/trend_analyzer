# Database Schema

## Primary Collections

### 1. analysis_sessions
Fields:
- `_id` (ObjectId)
- `query` (string)
- `total_articles` (int)
- `positive_count` (int)
- `negative_count` (int)
- `neutral_count` (int)
- `average_confidence` (float)
- `top_sources` (object)
- `status` (string)
- `created_at` (datetime)

### 2. articles
Fields:
- `_id` (ObjectId)
- `session_id` (string)
- `title` (string)
- `source` (string)
- `content` (string)
- `url` (string)
- `published_at` (datetime)
- `source_type` (string)
- `created_at` (datetime)

### 3. sentiment_results
Fields:
- `_id` (ObjectId)
- `session_id` (string)
- `article_id` (string)
- `sentiment_label` (positive/negative/neutral)
- `confidence_score` (float)
- `analyzed_at` (datetime)

## Index Recommendations

- `analysis_sessions.created_at` (desc)
- `analysis_sessions.query`
- `articles.session_id`
- `articles.published_at`
- `sentiment_results.session_id`
- `sentiment_results.article_id`
- `sentiment_results.analyzed_at`

## Data Relationship Logic

- One session has many articles.
- One article has one sentiment result in current design.
- Trends aggregate across sentiment results and article metadata.
