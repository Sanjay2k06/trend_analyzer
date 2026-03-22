# API Reference

Base URL: `http://localhost:8000`

## 1. Health
`GET /health`

Purpose: service diagnostics

## 2. News Fetch
`GET /api/news?query=<keyword>&include_twitter=<bool>&page_size=<int>`

Purpose: fetch raw article candidates

## 3. Analyze
`POST /api/analyze`

Body:
```json
{
  "keyword": "OpenAI",
  "run_in_background": false,
  "include_twitter": false
}
```

Returns summary + session id

## 4. Session History
`GET /api/history?page=1&page_size=20`

## 5. Session Summary
`GET /api/history/{session_id}`

## 6. Session Articles
`GET /api/history/{session_id}/articles?page=1&page_size=20&sentiment=positive`

## 7. Trends
`GET /api/trends?days=7`

## 8. Overview
`GET /api/overview`

## Expected Status Codes
- 200: success
- 400: bad request
- 404: not found
- 429: rate limited
- 500: server error

## Validation Notes
- `keyword` minimum length 2
- `days` range 1..90
- `sentiment` filter supports positive/negative/neutral
