# 🎯 Sentiment Analysis Platform - Complete UI Usage Guide

## 📍 Quick Start

**Frontend URL:** http://localhost:3000  
**Backend API:** http://localhost:8000  
**API Docs:** http://localhost:8000/docs

## 🧭 Navigation

### Priority Enhanced Navbar Features:
1. **Mobile Responsive Menu** - Click hamburger icon (☰) on mobile
2. **Live Search Bar** - Click 🔍 search icon to reveal dropdown search
3. **Notification Bell** - 🔔 with red indicator for new alerts
4. **Theme Toggle** - Switch between light/dark mode
5. **Icons Navigation** - 🏠 Home | 📊 Dashboard | 📰 Articles | 📈 Trends | ⚙️ Settings

---

## 📊 Main Dashboard (http://localhost:3000/dashboard)

### Basic Sentiment Analysis
**What it does:** Analyzes news articles for sentiment about a keyword

**How to use:**
1. Enter a keyword in the search box (e.g., "Tesla", "Bitcoin", "AI")
2. Click **"Start Analysis"** button
3. Wait for results (typically 5-10 seconds)

**Expected Output:**
- Total articles analyzed
- Positive/Negative/Neutral counts
- Average confidence score
- Sentiment pie chart
- Timeline graph
- Article list with details

**Sample Keywords to Test:**
- `OpenAI` - Technology news
- `Tesla` - Business/automotive
- `Climate Change` - Environmental
- `Bitcoin` - Cryptocurrency
- `Ukraine` - Political news

---

## 🎨 15 New Features Overview

### 1. 📊 Quick Stats Dashboard
**Location:** Top of dashboard page  
**Purpose:** Real-time overview of key metrics

**What you'll see:**
- Total sessions run
- Total articles analyzed
- Overall sentiment distribution
- Average accuracy percentage

**Auto-refreshes:** Every 60 seconds

---

### 2. ⚖️ Keyword Comparison
**Location:** Features page - Analysis Tools section  
**Purpose:** Compare sentiment between 2 different keywords

**How to use:**
1. Enter first keyword (e.g., "Tesla")
2. Enter second keyword (e.g., "Ford")
3. Click **"Compare"** button
4. View side-by-side sentiment results

**Example comparison:**
- Keyword 1: `Apple` vs Keyword 2: `Microsoft`
- Keyword 1: `Electric Cars` vs Keyword 2: `Gas Cars`

---

### 3. 💾 Saved Searches
**Location:** Features page - Search & Suggestions section  
**Purpose:** Save and manage your search history

**How to use:**
1. Run any analysis from dashboard
2. Keywords are automatically saved
3. Click ⭐ star icon to favorite a search
4. Click search to re-run analysis
5. Click 🗑️ trash icon to delete

**Stored in:** Browser localStorage (persists across sessions)

---

### 4. 🟢 Real-time Indicator
**Location:** Fixed bottom-right corner of all pages  
**Purpose:** Shows live connection status

**Indicators:**
- 🟢 Green dot = Connected
- Last update timestamp
- Update counter (increments every 30 seconds)

---

### 5. 💡 Keyword Suggestions
**Location:** Dashboard, below title  
**Purpose:** Quick access to popular/trending keywords

**Two tabs:**
- **Popular:** 16 pre-selected high-volume keywords
- **Trending:** 6 current trending topics

**Sample keywords included:**
- AI, Machine Learning, ChatGPT, OpenAI
- Bitcoin, Ethereum, Stock Market
- Climate Change, Electric Vehicles
- Twitter, Facebook, Google

**How to use:** Click any keyword button to auto-fill and analyze

---

### 6. 🔖 Article Bookmarks
**Location:** Features page - Data Management section  
**Purpose:** Save articles for later reading

**How to use:**
1. After running an analysis, click bookmark icon on any article
2. View all bookmarks in this component
3. Export bookmarks to JSON file
4. Remove bookmarks individually

**Features:**
- Sentiment badge on each bookmark
- Published date display
- "Open Article" link
- Export all bookmarks as JSON

---

### 7. 📅 Date Range Picker
**Location:** Dashboard, below search input  
**Purpose:** Filter analysis by date range

**Presets available:**
- Today
- Last 7 days
- Last 30 days
- Last 90 days
- Custom date range (from/to)

**How to use:**
1. Select a preset OR enter custom dates
2. Click **"Apply Filter"**
3. Analysis will only show articles in that range

---

### 8. ⚡ Batch Analysis
**Location:** Features page - Analysis Tools section  
**Purpose:** Analyze multiple keywords at once

**How to use:**
1. Enter first keyword
2. Click **"+ Add Keyword"** to add more
3. Add up to 10 keywords
4. Click **"Analyze X Keywords"**
5. View results for all keywords

**Example batch:**
```
Tesla
Ford
GM
Toyota
Honda
```

**Expected output:** Individual sentiment results for each keyword

---

### 9. 📜 Analysis Timeline
**Location:** Features page - Visualizations section  
**Purpose:** Visual history of past analyses

**What it shows:**
- Timeline with colored dots:
  - 🟢 Green = Positive sentiment
  - 🔴 Red = Negative sentiment
  - ⚪ Gray = Neutral sentiment
- Keyword analyzed
- Article count
- Date performed

---

### 10. 📤 Export Templates
**Location:** Features page - Export & Reports section  
**Purpose:** Export analysis in different formats

**5 Templates:**
1. **Executive Summary** (PDF) - High-level overview
2. **Detailed Report** (DOCX) - Complete analysis
3. **Presentation Slides** (PPTX) - Ready-to-present
4. **Data Spreadsheet** (XLSX) - Raw data
5. **Visual Infographic** (PNG) - Eye-catching summary

**How to use:** Click any template card to generate and download

---

### 11. 📡 API Usage Statistics
**Location:** Features page - Monitoring & Alerts section  
**Purpose:** Track API performance and usage

**Metrics tracked:**
- Total API calls made
- Average response time
- Per-endpoint statistics
- Last used timestamp

**Endpoints monitored:**
- `/api/analyze` - Sentiment analysis
- `/api/news` - News fetching
- `/api/trends` - Trend data
- `/api/history` - Analysis history

---

### 12. ☁️ Word Cloud Visualization
**Location:** Features page - Visualizations section  
**Purpose:** Visual representation of keyword frequencies

**How it works:**
- Analyzes article titles and content
- Removes common stop words
- Displays most frequent words
- Size indicates frequency

**Filters out:** "the", "and", "or", "is", etc.

---

### 13. 🎖️ Source Reliability Ratings
**Location:** Features page - Source Analysis section  
**Purpose:** Rate news sources by reliability

**Sources rated:**
- Reuters (95% - Highly Reliable)
- AP News (96% - Highly Reliable)
- WSJ (93% - Highly Reliable)
- NYTimes (90% - Highly Reliable)
- BBC (92% - Highly Reliable)
- CNN (85% - Moderately Reliable)
- Fox News (80% - Moderately Reliable)

**Displays:**
- Reliability percentage
- Articles analyzed count
- Color-coded bars (green/yellow/red)
- 🥇🥈🥉 Top 3 badges

---

### 14. 🚨 Sentiment Alerts
**Location:** Features page - Monitoring & Alerts section  
**Purpose:** Get notified of sentiment changes

**How to create alert:**
1. Enter keyword to monitor (e.g., "Tesla")
2. Choose alert type:
   - Any Change
   - Positive Spike
   - Negative Spike
3. Set threshold percentage (0-100%)
4. Click **"Create Alert"**

**Alert management:**
- 🔔 Enable/disable toggle
- 🗑️ Delete alert
- View threshold and type

**Example alert:**
```
Keyword: Tesla
Type: Negative Spike
Threshold: 70%
```
→ Alert when negative sentiment exceeds 70%

---

### 15. 📋 Report Generator
**Location:** Features page - Export & Reports section  
**Purpose:** Create custom comprehensive reports

**Configurable options:**
1. **Report Title** - Custom name
2. **Date Range** - Last 24h / 7d / 30d / 90d / All time
3. **Sections to Include:**
   - ✅ Executive Summary
   - ✅ Sentiment Analysis
   - ✅ Article Breakdown
   - ✅ Trending Topics
   - ✅ Source Analysis
   - ✅ Visual Charts
4. **Export Format** - PDF / HTML / DOCX

**How to use:**
1. Enter report title
2. Select date range
3. Toggle sections on/off
4. Choose format
5. Click **"Generate & Download Report"**

**Example report:**
```
Title: Tesla Q4 2024 Sentiment Report
Range: Last 30 days
Format: PDF
Sections: All 6 enabled
```

---

## 🧪 Testing API Endpoints

### 1. Health Check
```
GET http://localhost:8000/health
```
**Expected response:**
```json
{
  "status": "ok",
  "backend_version": "1.1.0",
  "mongodb_connected": true,
  "redis_connected": false,
  "model_loaded": true
}
```

---

### 2. News API Test
```
GET http://localhost:8000/api/news?query=Tesla&page_size=10
```
**Query parameters:**
- `query` (required): Keyword to search
- `page_size` (optional): Number of articles (default: 20)

**Expected response:**
```json
{
  "articles": [
    {
      "title": "Tesla Announces New Model",
      "source": "Reuters",
      "url": "https://...",
      "published_at": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 10
}
```

---

### 3. Sentiment Analysis Test
```
POST http://localhost:8000/api/analyze
Content-Type: application/json

{
  "query": "OpenAI",
  "use_cache": false,
  "options": {
    "includeTwitter": false
  }
}
```

**Request body:**
- `query` (required): Keyword to analyze
- `use_cache` (optional): Use cached results (default: true)
- `options` (optional): Additional parameters

**Expected response:**
```json
{
  "session_id": "abc123",
  "positive_count": 6,
  "negative_count": 20,
  "neutral_count": 24,
  "total_articles": 50,
  "average_confidence": 70.45,
  "processing_time": 8.2
}
```

---

### 4. Trends API Test
```
GET http://localhost:8000/api/trends?days=7
```
**Query parameters:**
- `days` (optional): Number of days (default: 7)

**Expected response:**
```json
{
  "sentiment_timeline": [
    {
      "date": "2024-01-15",
      "positive": 10,
      "neutral": 15,
      "negative": 5
    }
  ]
}
```

---

### 5. History API Test
```
GET http://localhost:8000/api/history?limit=10
```
**Query parameters:**
- `limit` (optional): Number of sessions (default: 10)

**Expected response:**
```json
{
  "sessions": [
    {
      "session_id": "abc123",
      "query": "Tesla",
      "created_at": "2024-01-15T10:30:00Z",
      "total_articles": 50,
      "positive_count": 15,
      "negative_count": 10,
      "neutral_count": 25
    }
  ]
}
```

---

### 6. Session Articles Test
```
GET http://localhost:8000/api/sessions/{session_id}/articles?page=1&page_size=20
```
**Path parameters:**
- `session_id`: From analysis response

**Query parameters:**
- `page` (optional): Page number (default: 1)
- `page_size` (optional): Items per page (default: 20)

**Expected response:**
```json
{
  "items": [
    {
      "title": "Article Title",
      "source": "Reuters",
      "url": "https://...",
      "sentiment_label": "positive",
      "confidence_score": 0.87,
      "published_at": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "page_size": 20
}
```

---

### 7. Overview Stats Test
```
GET http://localhost:8000/api/overview
```
**No parameters required**

**Expected response:**
```json
{
  "total_sessions": 25,
  "total_articles": 1250,
  "overall_positive": 450,
  "overall_negative": 300,
  "overall_neutral": 500,
  "avg_confidence": 75.3
}
```

---

## 🎯 Sample Test Scenarios

### Scenario 1: Full Analysis Workflow
1. Go to http://localhost:3000/dashboard
2. Enter keyword: `OpenAI`
3. Click "Start Analysis"
4. Wait for completion
5. Verify:
   - Summary stats populated
   - Pie chart shows distribution
   - Timeline shows trends
   - Articles table has 50 rows
6. Click "Export CSV" button
7. Verify CSV download
8. Click an article row
9. Verify modal opens with details

---

### Scenario 2: Comparison Analysis
1. Go to http://localhost:3000/features
2. Scroll to "Keyword Comparison"
3. Enter Keyword 1: `Tesla`
4. Enter Keyword 2: `Ford`
5. Click "Compare"
6. Verify side-by-side results display

---

### Scenario 3: Batch Analysis
1. Go to http://localhost:3000/features
2. Find "Batch Analysis" section
3. Enter keywords:
   - `AI`
   - `Machine Learning`
   - `ChatGPT`
4. Click "Analyze 3 Keywords"
5. Watch progress toasts
6. Verify all results display

---

### Scenario 4: Save and Bookmark
1. Run analysis for keyword `Bitcoin`
2. Verify keyword appears in "Saved Searches"
3. Click ⭐ to favorite
4. In articles, click bookmark icon
5. Go to "Article Bookmarks"
6. Verify bookmarked article appears
7. Click "Export Bookmarks"
8. Verify JSON download

---

### Scenario 5: Create Alert
1. Go to "Sentiment Alerts" section
2. Enter keyword: `Tesla`
3. Select type: "Negative Spike"
4. Set threshold: 75%
5. Click "Create Alert"
6. Verify alert appears in list
7. Toggle 🔔 to disable/enable
8. Verify localStorage persistence

---

## 🐛 Troubleshooting

### Issue: Dashboard shows 500 error
**Solution:** Backend may not be running
```powershell
cd backend
uvicorn app.main:app --reload
```

### Issue: No articles returned
**Check:**
- News API key is valid (check backend/.env)
- MongoDB is running
- Internet connection active

### Issue: Features not loading
**Solution:** Clear browser cache and localStorage
```javascript
// In browser console:
localStorage.clear();
location.reload();
```

### Issue: API calls timing out
**Check:**
- Backend server status at http://localhost:8000/health
- MongoDB connection
- Check backend logs for errors

---

## 🔑 API Keys Configuration

### Required Keys (in `backend/.env`):
```env
NEWS_API_KEY=66b7fa9d77b34e78b977e74af97bf529
GOOGLE_API_KEY=AIzaSyCErO-0aFeWoKcUbVw2_506TgOS56Tbv1M
TWITTER_BEARER_TOKEN=your_token_here
```

---

## 📊 Expected Performance

| Endpoint | Avg Response Time | Cache Impact |
|----------|------------------|--------------|
| /api/analyze | 8-12 seconds | 90% faster with cache |
| /api/news | 2-3 seconds | 95% faster with cache |
| /api/trends | 1-2 seconds | Minimal impact |
| /api/history | < 1 second | N/A |

---

## 🎨 UI Color Coding

### Sentiment Colors:
- 🟢 **Green** - Positive sentiment
- 🔴 **Red** - Negative sentiment  
- ⚪ **Gray** - Neutral sentiment

### Status Colors:
- 🟢 **Green** - Connected/Active
- 🟡 **Yellow** - Warning
- 🔴 **Red** - Error/Disconnected

---

## 📱 Mobile Responsiveness

All features are mobile-responsive:
- Navbar collapses to hamburger menu
- Grid layouts stack on smaller screens
- Touch-friendly button sizes
- Swipe gestures for cards

**Test on mobile:**
1. Open http://localhost:3000 on mobile device
2. or Use Chrome DevTools (F12) > Device toolbar
3. Test iPhone/Android viewports

---

## ✅ Pre-Launch Checklist

Before demonstrating:
- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] MongoDB connected
- [ ] News API key valid
- [ ] Test analysis with "OpenAI" keyword
- [ ] All features page accessible
- [ ] No console errors in browser
- [ ] Toast notifications working
- [ ] Export buttons functional

---

## 📞 Support

For issues, check:
1. Backend logs: `http://localhost:8000/logs`
2. Browser console: F12 > Console tab
3. Network tab: F12 > Network for API errors
4. MongoDB logs: Check MongoDB Compass

---

**Last Updated:** January 2024  
**Version:** 2.0.0  
**Features:** 15 New + 25 Original = 40 Total Features
