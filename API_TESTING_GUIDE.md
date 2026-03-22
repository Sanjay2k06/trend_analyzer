# 🧪 API Testing Guide - Complete Reference

## 🔗 Base URL
```
http://localhost:8000
```

## 📚 Interactive API Documentation
FastAPI automatically generates interactive API docs:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

---

## 🧪 All API Endpoints

### 1. Health Check ✅
**Purpose:** Verify backend services are running

#### cURL Command:
```bash
curl http://localhost:8000/health
```

#### PowerShell Command:
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/health" -Method GET
```

#### Expected Response:
```json
{
  "status": "ok",
  "backend_version": "1.1.0",
  "mongodb_connected": true,
  "redis_connected": false,
  "model_loaded": true
}
```

#### Response Fields:
- `status`: "ok" or "error"
- `backend_version`: Current API version
- `mongodb_connected`: Database connection status
- `redis_connected`: Cache connection status (false = graceful degradation)
- `model_loaded`: BERT sentiment model status

#### Status Codes:
- `200` - All systems operational
- `503` - Service unavailable

---

### 2. Fetch News Articles 📰
**Purpose:** Get news articles for a keyword

#### cURL Command:
```bash
curl -X GET "http://localhost:8000/api/news?query=Tesla&page_size=10"
```

#### PowerShell Command:
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/news?query=Tesla&page_size=10" -Method GET
$response | ConvertTo-Json -Depth 5
```

#### Query Parameters:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `query` | string | Yes | - | Keyword to search for |
| `page_size` | integer | No | 20 | Number of articles (max: 100) |

#### Sample Request with Multiple Parameters:
```bash
curl -X GET "http://localhost:8000/api/news?query=Bitcoin&page_size=50"
```

#### Expected Response:
```json
{
  "articles": [
    {
      "title": "Tesla Announces New Electric Vehicle Model",
      "source": "Reuters",
      "url": "https://reuters.com/article/...",
      "published_at": "2024-01-15T10:30:00Z",
      "author": "John Smith",
      "description": "Tesla has unveiled its latest electric vehicle..."
    },
    {
      "title": "Tesla Stock Rises After Earnings Report",
      "source": "Bloomberg",
      "url": "https://bloomberg.com/news/...",
      "published_at": "2024-01-14T15:20:00Z",
      "author": "Jane Doe",
      "description": "Shares of Tesla jumped 5% following..."
    }
  ],
  "total": 10,
  "query": "Tesla",
  "timestamp": "2024-01-15T12:00:00Z"
}
```

#### Status Codes:
- `200` - Success
- `400` - Missing or invalid query parameter
- `429` - Rate limit exceeded (News API)
- `500` - Internal server error

---

### 3. Run Sentiment Analysis 📊
**Purpose:** Analyze sentiment for a keyword

#### cURL Command:
```bash
curl -X POST "http://localhost:8000/api/analyze" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "OpenAI",
    "use_cache": false,
    "options": {
      "includeTwitter": false
    }
  }'
```

#### PowerShell Command:
```powershell
$body = @{
    query = "OpenAI"
    use_cache = $false
    options = @{
        includeTwitter = $false
    }
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:8000/api/analyze" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response | ConvertTo-Json -Depth 5
```

#### Request Body:
```json
{
  "query": "OpenAI",
  "use_cache": false,
  "options": {
    "includeTwitter": false,
    "maxArticles": 50
  }
}
```

#### Request Fields:
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `query` | string | Yes | - | Keyword to analyze |
| `use_cache` | boolean | No | true | Use cached results if available |
| `options.includeTwitter` | boolean | No | false | Include Twitter sentiment |
| `options.maxArticles` | integer | No | 50 | Max articles to analyze |

#### Expected Response:
```json
{
  "session_id": "507f1f77bcf86cd799439011",
  "query": "OpenAI",
  "positive_count": 6,
  "negative_count": 20,
  "neutral_count": 24,
  "total_articles": 50,
  "average_confidence": 70.45,
  "processing_time": 8.2,
  "created_at": "2024-01-15T12:00:00Z",
  "sentiment_distribution": {
    "positive": 12.0,
    "negative": 40.0,
    "neutral": 48.0
  }
}
```

#### Response Fields:
- `session_id`: Unique identifier for this analysis session
- `query`: Keyword that was analyzed
- `positive_count`: Number of positive articles
- `negative_count`: Number of negative articles
- `neutral_count`: Number of neutral articles
- `total_articles`: Total articles analyzed
- `average_confidence`: Average model confidence (0-100)
- `processing_time`: Time taken in seconds
- `sentiment_distribution`: Percentage breakdown

#### Status Codes:
- `200` - Analysis completed successfully
- `400` - Invalid request body
- `422` - Validation error
- `500` - Analysis failed

---

### 4. Get Sentiment Trends 📈
**Purpose:** Get historical sentiment trends

#### cURL Command:
```bash
curl -X GET "http://localhost:8000/api/trends?days=7"
```

#### PowerShell Command:
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/trends?days=7" -Method GET
$response | ConvertTo-Json -Depth 5
```

#### Query Parameters:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `days` | integer | No | 7 | Number of days to fetch (max: 90) |

#### Sample Requests:
```bash
# Last 24 hours
curl -X GET "http://localhost:8000/api/trends?days=1"

# Last 30 days
curl -X GET "http://localhost:8000/api/trends?days=30"

# Last 90 days
curl -X GET "http://localhost:8000/api/trends?days=90"
```

#### Expected Response:
```json
{
  "sentiment_timeline": [
    {
      "date": "2024-01-15",
      "positive": 10,
      "neutral": 15,
      "negative": 5,
      "total": 30
    },
    {
      "date": "2024-01-14",
      "positive": 8,
      "neutral": 12,
      "negative": 10,
      "total": 30
    },
    {
      "date": "2024-01-13",
      "positive": 12,
      "neutral": 10,
      "negative": 8,
      "total": 30
    }
  ],
  "summary": {
    "total_days": 7,
    "avg_positive": 10.5,
    "avg_negative": 7.2,
    "avg_neutral": 12.3
  }
}
```

#### Status Codes:
- `200` - Success
- `400` - Invalid days parameter
- `500` - Database error

---

### 5. Get Analysis History 📜
**Purpose:** Retrieve past analysis sessions

#### cURL Command:
```bash
curl -X GET "http://localhost:8000/api/history?limit=10"
```

#### PowerShell Command:
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/history?limit=10" -Method GET
$response | ConvertTo-Json -Depth 5
```

#### Query Parameters:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `limit` | integer | No | 10 | Max sessions to return (max: 100) |

#### Expected Response:
```json
{
  "sessions": [
    {
      "session_id": "507f1f77bcf86cd799439011",
      "query": "Tesla",
      "created_at": "2024-01-15T10:30:00Z",
      "total_articles": 50,
      "positive_count": 15,
      "negative_count": 10,
      "neutral_count": 25,
      "average_confidence": 72.5
    },
    {
      "session_id": "507f1f77bcf86cd799439012",
      "query": "Bitcoin",
      "created_at": "2024-01-15T09:15:00Z",
      "total_articles": 50,
      "positive_count": 20,
      "negative_count": 15,
      "neutral_count": 15,
      "average_confidence": 68.3
    }
  ],
  "total": 25,
  "limit": 10
}
```

#### Status Codes:
- `200` - Success
- `400` - Invalid limit parameter
- `500` - Database error

---

### 6. Get Session Articles 📋
**Purpose:** Get articles from a specific analysis session

#### cURL Command:
```bash
curl -X GET "http://localhost:8000/api/sessions/507f1f77bcf86cd799439011/articles?page=1&page_size=20"
```

#### PowerShell Command:
```powershell
$sessionId = "507f1f77bcf86cd799439011"
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/sessions/$sessionId/articles?page=1&page_size=20" -Method GET
$response | ConvertTo-Json -Depth 5
```

#### Path Parameters:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | string | Yes | Session ID from analysis response |

#### Query Parameters:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | integer | No | 1 | Page number (starts at 1) |
| `page_size` | integer | No | 20 | Items per page (max: 100) |

#### Expected Response:
```json
{
  "items": [
    {
      "title": "Tesla Unveils New Vehicle",
      "source": "Reuters",
      "url": "https://reuters.com/article/...",
      "content": "Tesla CEO announced...",
      "sentiment_label": "positive",
      "confidence_score": 0.87,
      "published_at": "2024-01-15T10:30:00Z",
      "author": "John Smith",
      "analyzed_at": "2024-01-15T12:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "page_size": 20,
  "pages": 3
}
```

#### Status Codes:
- `200` - Success
- `404` - Session not found
- `400` - Invalid pagination parameters
- `500` - Database error

---

### 7. Get Overview Statistics 📊
**Purpose:** Get platform-wide usage statistics

#### cURL Command:
```bash
curl -X GET "http://localhost:8000/api/overview"
```

#### PowerShell Command:
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/overview" -Method GET
$response | ConvertTo-Json -Depth 5
```

#### No Parameters Required

#### Expected Response:
```json
{
  "total_sessions": 25,
  "total_articles": 1250,
  "overall_positive": 450,
  "overall_negative": 300,
  "overall_neutral": 500,
  "avg_confidence": 75.3,
  "most_analyzed_keywords": [
    {"keyword": "Tesla", "count": 5},
    {"keyword": "Bitcoin", "count": 4},
    {"keyword": "OpenAI", "count": 3}
  ],
  "recent_activity": {
    "last_24h": 5,
    "last_7d": 15,
    "last_30d": 25
  }
}
```

#### Status Codes:
- `200` - Success
- `500` - Database error

---

## 🧪 Complete Test Suite

### Test 1: Basic Health Check
```powershell
# Check if backend is running
$health = Invoke-RestMethod -Uri "http://localhost:8000/health"
Write-Host "Status: $($health.status)"
Write-Host "MongoDB: $($health.mongodb_connected)"
Write-Host "Model Loaded: $($health.model_loaded)"
```

**Expected:** All should return `true` or `ok`

---

### Test 2: Fetch News
```powershell
# Fetch 10 news articles about AI
$news = Invoke-RestMethod -Uri "http://localhost:8000/api/news?query=AI&page_size=10"
Write-Host "Total articles: $($news.total)"
Write-Host "First article: $($news.articles[0].title)"
```

**Expected:** 10 articles related to AI

---

### Test 3: Full Analysis Workflow
```powershell
# Step 1: Run analysis
$analysisBody = @{
    query = "OpenAI"
    use_cache = $false
    options = @{ includeTwitter = $false }
} | ConvertTo-Json

$analysis = Invoke-RestMethod -Uri "http://localhost:8000/api/analyze" `
    -Method POST -Body $analysisBody -ContentType "application/json"

Write-Host "Session ID: $($analysis.session_id)"
Write-Host "Total Articles: $($analysis.total_articles)"
Write-Host "Positive: $($analysis.positive_count)"
Write-Host "Negative: $($analysis.negative_count)"
Write-Host "Neutral: $($analysis.neutral_count)"

# Step 2: Get articles from session
$sessionId = $analysis.session_id
$articles = Invoke-RestMethod -Uri "http://localhost:8000/api/sessions/$sessionId/articles?page=1&page_size=10"

Write-Host "Article count: $($articles.items.Count)"
Write-Host "First article sentiment: $($articles.items[0].sentiment_label)"
```

**Expected:**
- Analysis completes in 8-12 seconds
- Returns 50 articles
- Sentiment distribution appears
- Articles retrieved successfully

---

### Test 4: Historical Trends
```powershell
# Get 7-day trend data
$trends = Invoke-RestMethod -Uri "http://localhost:8000/api/trends?days=7"
Write-Host "Days of data: $($trends.sentiment_timeline.Count)"
$trends.sentiment_timeline | ForEach-Object {
    Write-Host "Date: $($_.date) - Pos: $($_.positive), Neg: $($_.negative), Neu: $($_.neutral)"
}
```

**Expected:** 7 days of sentiment data

---

### Test 5: Analysis History
```powershell
# Get last 5 analysis sessions
$history = Invoke-RestMethod -Uri "http://localhost:8000/api/history?limit=5"
Write-Host "Total sessions: $($history.total)"
$history.sessions | ForEach-Object {
    Write-Host "Query: $($_.query) | Articles: $($_.total_articles) | Date: $($_.created_at)"
}
```

**Expected:** List of recent analysis sessions

---

### Test 6: Overview Stats
```powershell
# Get platform statistics
$overview = Invoke-RestMethod -Uri "http://localhost:8000/api/overview"
Write-Host "Total Sessions: $($overview.total_sessions)"
Write-Host "Total Articles: $($overview.total_articles)"
Write-Host "Overall Sentiment - Pos: $($overview.overall_positive), Neg: $($overview.overall_negative)"
Write-Host "Top Keywords:"
$overview.most_analyzed_keywords | ForEach-Object {
    Write-Host "  - $($_.keyword): $($_.count) times"
}
```

**Expected:** Platform-wide statistics

---

## 📦 Postman Collection

### Import this JSON into Postman:

```json
{
  "info": {
    "name": "Sentiment Analysis API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "http://localhost:8000/health"
      }
    },
    {
      "name": "Fetch News",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:8000/api/news?query=Tesla&page_size=10",
          "query": [
            {"key": "query", "value": "Tesla"},
            {"key": "page_size", "value": "10"}
          ]
        }
      }
    },
    {
      "name": "Run Analysis",
      "request": {
        "method": "POST",
        "url": "http://localhost:8000/api/analyze",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"query\": \"OpenAI\",\n  \"use_cache\": false,\n  \"options\": {\n    \"includeTwitter\": false\n  }\n}"
        }
      }
    },
    {
      "name": "Get Trends",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:8000/api/trends?days=7",
          "query": [{"key": "days", "value": "7"}]
        }
      }
    },
    {
      "name": "Get History",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:8000/api/history?limit=10",
          "query": [{"key": "limit", "value": "10"}]
        }
      }
    },
    {
      "name": "Get Session Articles",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:8000/api/sessions/{{session_id}}/articles?page=1&page_size=20",
          "query": [
            {"key": "page", "value": "1"},
            {"key": "page_size", "value": "20"}
          ]
        }
      }
    },
    {
      "name": "Get Overview",
      "request": {
        "method": "GET",
        "url": "http://localhost:8000/api/overview"
      }
    }
  ]
}
```

---

## 🎯 Sample Test Keywords

### Technology:
- `AI`
- `Machine Learning`
- `ChatGPT`
- `OpenAI`
- `Google`
- `Microsoft`

### Business:
- `Tesla`
- `Apple`
- `Amazon`
- `Stock Market`
- `Inflation`
- `Economy`

### Cryptocurrency:
- `Bitcoin`
- `Ethereum`
- `Cryptocurrency`
- `NFT`
- `Blockchain`

### Environment:
- `Climate Change`
- `Electric Vehicles`
- `Renewable Energy`
- `Global Warming`

### Politics:
- `Ukraine`
- `Election`
- `Biden`
- `Trump`

---

## 📊 Performance Benchmarks

| Test Type | Endpoint | Expected Response Time | With Cache |
|-----------|----------|----------------------|------------|
| Health Check | `/health` | < 100ms | N/A |
| Fetch News | `/api/news` | 2-3s | < 200ms |
| Analysis | `/api/analyze` | 8-12s | < 500ms |
| Trends | `/api/trends` | 1-2s | < 300ms |
| History | `/api/history` | < 500ms | N/A |
| Session Articles | `/api/sessions/{id}/articles` | < 1s | N/A |
| Overview | `/api/overview` | < 500ms | < 100ms |

---

## 🐛 Common Errors & Solutions

### Error: Connection refused
```
{
  "detail": "Connection refused"
}
```
**Solution:** Backend not running. Start with:
```powershell
cd backend
uvicorn app.main:app --reload
```

---

### Error: Invalid API key
```
{
  "status": "error",
  "message": "Invalid News API key"
}
```
**Solution:** Check `backend/.env` has valid `NEWS_API_KEY`

---

### Error: MongoDB not connected
```
{
  "mongodb_connected": false
}
```
**Solution:** Start MongoDB service:
```powershell
net start MongoDB
```

---

### Error: Rate limit exceeded
```
{
  "status": "error",
  "message": "Rate limit exceeded"
}
```
**Solution:** Wait 1 minute or use a different News API key

---

### Error: Invalid session ID
```
{
  "detail": "Session not found"
}
```
**Solution:** Use a valid `session_id` from a recent analysis

---

## ✅ Validation Checklist

Before testing:
- [ ] Backend running on port 8000
- [ ] MongoDB running and connected
- [ ] News API key configured
- [ ] Google API key configured
- [ ] BERT model loaded (`model_loaded: true`)
- [ ] Health check returns `200 OK`

Test each endpoint:
- [ ] `/health` - Returns ok status
- [ ] `/api/news` - Fetches articles
- [ ] `/api/analyze` - Completes analysis
- [ ] `/api/trends` - Returns timeline
- [ ] `/api/history` - Shows sessions
- [ ] `/api/sessions/{id}/articles` - Gets articles
- [ ] `/api/overview` - Platform stats

---

## 📝 Notes

1. **Cache Behavior:** First request is slow, subsequent requests are fast
2. **Rate Limits:** News API allows 100 requests/day on free tier
3. **Timeout:** Analysis endpoint has 30-second timeout
4. **Pagination:** Use `page` and `page_size` for large result sets
5. **Session IDs:** Store `session_id` from analysis to fetch articles later

---

**Last Updated:** January 2024  
**API Version:** 1.1.0  
**Documentation:** http://localhost:8000/docs
