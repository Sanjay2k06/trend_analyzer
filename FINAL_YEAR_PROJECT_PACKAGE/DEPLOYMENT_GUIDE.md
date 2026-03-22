# Deployment Guide

## Option A: Local Demo Deployment

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB
- Optional Redis

### Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend
```powershell
cd frontend
npm install
npm run build
npm run start
```

## Option B: Cloud Deployment

### Frontend
- Deploy `frontend` on Vercel
- Set `NEXT_PUBLIC_API_BASE_URL`

### Backend
- Deploy FastAPI on Render/Railway/Azure
- Configure env vars from `.env`

### Database
- Use MongoDB Atlas
- Update `MONGODB_URI`

### Cache (Optional)
- Use Redis Cloud
- Update Redis URI

## Recommended Environment Variables

Backend:
- `MONGODB_URI`
- `NEWS_API_KEY`
- `GOOGLE_API_KEY`
- `TWITTER_BEARER_TOKEN` (optional)
- Redis config variables

Frontend:
- `NEXT_PUBLIC_API_BASE_URL`

## CI/CD Suggestion

GitHub Actions pipeline:
1. Lint
2. Test
3. Build frontend
4. Validate backend startup
