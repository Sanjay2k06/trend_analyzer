# System Architecture

## High-Level Architecture

```mermaid
flowchart LR
  U[User Browser] --> F[Next.js Frontend]
  F --> B[FastAPI Backend]
  B --> M[(MongoDB)]
  B --> R[(Redis Optional Cache)]
  B --> N[News API Providers]
  B --> S[NLP Sentiment Engine]
```

## Component Breakdown

### Frontend Layer
- Landing page and SaaS layout
- Dashboard, Articles, Trends, Settings
- Strategic Signal Command Center
- Reusable chart/table/components

### API Layer
- `/health`
- `/api/news`
- `/api/analyze`
- `/api/history`
- `/api/history/{session_id}`
- `/api/history/{session_id}/articles`
- `/api/trends`
- `/api/overview`

### Service Layer
- News ingestion and cleaning
- Sentiment analysis pipeline
- Trend computation
- Cache service with graceful fallback

### Data Layer
- MongoDB collections for sessions/articles/sentiments
- Redis for transient caching

## Request Flow (Analysis)

1. User submits keyword from frontend.
2. Frontend calls `POST /api/analyze`.
3. Backend fetches news, runs sentiment model, stores results.
4. Frontend fetches articles + trends for visualization.

## Reliability Considerations

- Optional Redis: system continues if cache fails.
- Error middleware with structured responses.
- Health endpoint for runtime diagnostics.
