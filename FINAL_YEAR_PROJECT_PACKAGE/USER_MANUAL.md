# User Manual

## 1. Start Application

### Backend
```powershell
cd backend
uvicorn app.main:app --reload
```

### Frontend
```powershell
cd frontend
npm run dev
```

Open:
- Frontend: `http://localhost:3000`
- API docs: `http://localhost:8000/docs`

## 2. Dashboard Usage

1. Enter keyword (example: `OpenAI`, `Bitcoin`, `Tesla`)
2. Click `Start Analysis`
3. Review summary cards, sentiment chart, trend timeline
4. Inspect article table and export if needed

## 3. Article Explorer Usage

1. Open Articles page
2. Click `Load Latest Session` (or auto-load)
3. Search titles, filter sentiment, sort by date

## 4. Trends Usage

1. Open Trends page
2. Select day window (3/7/14/30)
3. Click `Refresh Trends`
4. Review keyword frequency, timeline, source list

## 5. Strategic Signal Command Center

1. Open `Intelligence Studio`
2. Click `Refresh Intelligence`
3. Use all modules:
- Momentum Shift Signal
- Cross-Source Alignment Index
- Scenario Projection
- Competitive Signal Matrix
- Smart Alert Rules
- Insight Brief Generator

## 6. Troubleshooting

### Health is degraded
- Usually Redis is unavailable.
- Core APIs still work due to fallback behavior.

### No articles visible
- Run Dashboard analysis first, then revisit Articles page.

### Slow analysis
- Expected when model loads or network latency is high.
