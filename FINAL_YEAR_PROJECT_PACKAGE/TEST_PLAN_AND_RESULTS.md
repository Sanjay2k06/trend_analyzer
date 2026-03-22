# Test Plan and Results

## 1. Test Strategy

- Functional testing for all core endpoints
- UI workflow testing for Dashboard/Articles/Trends
- Integration checks between frontend and backend
- Basic resilience testing (Redis unavailable)

## 2. Core Functional Test Cases

### TC-01 Health Endpoint
- Request: `GET /health`
- Expected: service status object
- Result: Pass (status can be degraded when Redis is down)

### TC-02 News Fetch
- Request: `GET /api/news?query=OpenAI&page_size=5&include_twitter=false`
- Expected: article payload with `total_articles`
- Result: Pass

### TC-03 Analysis Run
- Request: `POST /api/analyze`
- Expected: summary with counts + `session_id`
- Result: Pass

### TC-04 Session History
- Request: `GET /api/history`
- Expected: session list
- Result: Pass

### TC-05 Session Articles
- Request: `GET /api/history/{session_id}/articles`
- Expected: article list with sentiment/confidence
- Result: Pass

### TC-06 Trends
- Request: `GET /api/trends?days=14`
- Expected: timeline + keyword distribution
- Result: Pass

### TC-07 Overview
- Request: `GET /api/overview`
- Expected: total sessions/articles + distribution
- Result: Pass

## 3. Frontend Workflow Tests

### WF-01 Dashboard
- Input keyword and run analysis
- Verify summary cards, charts, and table update
- Result: Pass

### WF-02 Article Explorer
- Load latest session
- Search/filter/sort table rows
- Result: Pass

### WF-03 Trends Page
- Change day window
- Verify charts/lists refresh
- Result: Pass

### WF-04 Strategic Signal Command Center
- Refresh data
- Run comparison
- Evaluate rule
- Generate brief
- Result: Pass

## 4. Performance Snapshot

- `health`: fast response
- `trends/overview/history`: typically sub-second to low-seconds
- `analyze`: slower due to model inference and data ingestion

## 5. Reliability Observations

- Backend remains functional when Redis is not available.
- Health endpoint may show degraded due to cache service.
