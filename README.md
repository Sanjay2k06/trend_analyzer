# AI News Intelligence Platform

Production-style full-stack implementation for real-time news sentiment analysis and trend detection.

## Stack

- Backend: FastAPI, Motor (MongoDB), Redis, HuggingFace Transformers (BERT), BackgroundTasks
- Frontend: Next.js 14, TypeScript, TailwindCSS, Framer Motion, Recharts
- Infra: Docker, docker-compose

## Project Structure

- `backend/` FastAPI service using clean modular architecture
- `frontend/` Next.js analytics UI with landing + dashboard + explorer + trends pages
- `docker-compose.yml` local orchestration for backend + MongoDB + Redis

## Backend Highlights

- Clean service layers: `news_service`, `sentiment_service`, `trend_service`, `cache_service`
- Async MongoDB integration with Motor
- Redis caching for news queries
- Structured logging + centralized exception handling
- Security baseline: CORS + rate limiting + request validation
- Health check: MongoDB + Redis + model readiness
- APIs:
  - `GET /health`
  - `GET /api/news?query=AI&include_twitter=true`
  - `DELETE /api/news/cache/{query}`
  - `POST /api/analyze`
  - `GET /api/overview`
  - `GET /api/trends?days=7`
  - `GET /api/history`
  - `GET /api/history/{session_id}`
  - `GET /api/history/{session_id}/articles`

## Frontend Highlights

- Handcrafted portfolio-style dark UI
- Landing anatomy with hero, social proof, about, features, CTA, insights, footer
- Dashboard with keyword analysis flow, charts, and article modal
- Article explorer with search and sort
- Trends page with keyword frequency and sentiment timeline
- Loading skeleton states and motion transitions

## Run Locally (Docker)

```bash
docker compose up --build
```

Backend docs:

- `http://localhost:8000/docs`

Frontend run (separate terminal):

```bash
cd frontend
npm install
npm run dev
```

## Run Backend Without Docker

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Notes

- `backend/.env` includes your provided NewsAPI and Twitter credentials.
- Keep `backend/.env` out of source control (already covered in `.gitignore`).
- Detailed deliverables are listed in `FEATURES_25.md` and `ANIMATIONS_25.md`.
