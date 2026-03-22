# AI/ML News Intelligence Platform
## Final Year Project Presentation

- Project Type: Full-stack AI/ML analytics platform
- Domain: Real-time sentiment intelligence from news streams
- Stack: FastAPI + Next.js + MongoDB + Redis + Transformers (PyTorch)

---

# Problem Statement

- Organizations track news manually across many websites.
- Manual analysis is slow, subjective, and hard to scale.
- Existing dashboards often show only basic charts, without predictive or operational intelligence.
- Teams need one platform for collection, analysis, alerts, trends, and decisions.

---

# Why This Project Is Needed

- Faster decision-making from live sentiment and trend signals.
- Reduces analyst effort through automation and scheduled analysis.
- Improves risk detection with alert rules and anomaly views.
- Converts unstructured text into measurable insights.
- Supports strategic planning with evidence-based dashboards.

---

# Who Are The Users

- Business Analysts: track market and brand sentiment.
- Product Teams: monitor launch reactions and user perception.
- Marketing Teams: measure campaign impact and brand health.
- Risk/Compliance Teams: identify policy, legal, and reputation risks.
- Researchers/Students: experiment with NLP workflows and analytics.
- Management/Decision Makers: consume KPI-level insights for planning.
- Developers/Admins: configure, monitor, and maintain the platform.

---

# User Roles In System

- Viewer
  - View dashboards, trends, reports, and filtered article intelligence.
- Analyst
  - All viewer actions plus watchlist, alert creation, compare matrix, and action feed workflows.

Note: Role-based access is implemented with token-based demo authentication (`/api/auth/login`).

---

# Existing System vs Proposed System

## Existing System (Traditional)

- Manual news reading from multiple portals.
- Spreadsheet-based sentiment tagging.
- No centralized history of analysis sessions.
- No live alerts or scheduled auto-analysis.
- Limited scalability and slow decision cycle.
- High human bias and inconsistency.

## Proposed System (This Project)

- Automated article collection from APIs.
- AI/ML sentiment classification for each article.
- Session-based storage and historical analytics.
- Watchlist scheduler with periodic analysis jobs.
- Alert engine (`negative_ratio`, `volume_spike`, `polarity_shift`).
- Real-time operations UI with filters, clusters, entities, and trend playback.
- Export-ready report support and API-driven architecture.

---

# Proposed System Architecture

- Frontend: Next.js 14 (TypeScript, Tailwind, Framer Motion, Recharts)
- Backend: FastAPI (async, modular service layers)
- Database: MongoDB (sessions, articles, sentiment results, alerts, watchlists)
- Cache: Redis (query/result caching and performance)
- ML Layer: Hugging Face Transformers pipeline on PyTorch backend
- Integrations: News API, optional Twitter/X source ingestion
- Ops: Docker Compose for MongoDB + Redis, local services for frontend/backend

---

# Algorithms Used

## 1) Transformer-Based Sentiment Analysis

- Model task: `sentiment-analysis`
- Framework: `transformers`
- Backend: `pytorch`
- Model: `cardiffnlp/twitter-roberta-base-sentiment-latest`
- Process:
  - Input text cleaned and truncated to 512 tokens.
  - Inference via pipeline.
  - Label normalization to `positive`, `negative`, `neutral`.
  - Confidence score stored per article.

## 2) Rule-Based Alerting

- `negative_ratio`: negative sentiment share over threshold.
- `volume_spike`: current article volume vs mean baseline.
- `polarity_shift`: absolute divergence between positive and negative share.

## 3) Trend and Forecast Logic

- Time-windowed sentiment timeline aggregation.
- Scenario projection using last-step delta extrapolation.
- Cross-source consensus score based on source-level sentiment balance.

## 4) Data Processing Utilities

- URL+title deduplication.
- Source reliability scoring and badge classification.
- Entity extraction from title tokens (capitalized term heuristics).

---

# How Users Use The System (End-to-End Flow)

1. User opens dashboard/workbench/innovation views.
2. User enters keyword or creates watchlist item.
3. Backend fetches news, cleans content, removes duplicates.
4. ML model runs sentiment inference per article.
5. Results are stored in MongoDB as session + sentiment documents.
6. UI displays charts, source insights, entities, and timeline.
7. Analyst configures alert rules and evaluates triggers.
8. Scheduler runs automatic analyses for watchlist keywords.
9. Alerts/events appear in Notification Center and Action Feed.
10. User exports report and uses insights for business decisions.

---

# Why This Is Innovative

- Not just sentiment classification, but full intelligence workflow.
- Integrates AI/ML with operational modules (watchlist + scheduler + alerts).
- Converts model output into actionable strategy features.
- Supports both synchronous and background analysis execution.
- Includes explainable, user-facing indicators (confidence, source mix, trends, event timeline).
- Bridges software engineering + machine learning + product design in one deployable solution.

---

# Pitching Points

- Production-style architecture suitable for real deployments.
- Real-time API-driven intelligence, not static/mock-only UI.
- Clear business value: early risk detection and faster decisions.
- Extendable model layer (swap/upgrade NLP models).
- Scalable async backend with caching and modular services.
- Strong final-year scope: backend engineering, ML pipeline, data modeling, and UX.
- Viva-friendly: measurable outcomes (sessions, trend metrics, alert hit rate).

---

# Why It Qualifies As A Final Year Project

- Covers complete SDLC: requirement, design, development, testing, deployment.
- Demonstrates interdisciplinary skills:
  - AI/ML (transformer inference, confidence scoring)
  - Backend engineering (FastAPI, async APIs, scheduler, auth)
  - Data engineering (MongoDB schema, aggregation, history)
  - Frontend analytics UX (multi-page dashboard, advanced filters)
  - DevOps basics (Docker Compose, environment setup)
- Solves a real-world problem with practical impact.
- Produces a deployable, demonstrable product instead of a small prototype.

---

# Commands To Run The Project

## Prerequisites

- Python 3.11+
- Node.js 18+
- Docker Desktop

## 1) Start Databases (MongoDB + Redis)

```bash
docker compose up -d mongodb redis
```

## 2) Run Backend

```bash
cd backend
python -m venv ..\.venv
..\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## 3) Run Frontend

```bash
cd frontend
npm install
npm run dev
```

## 4) Access URLs

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`
- API Docs: `http://localhost:8000/docs`

---

# Suggested Demo Script (For Presentation)

1. Show `/dashboard`: run keyword analysis.
2. Show `/innovation`: explain 10 signal modules.
3. Show `/workbench`: create watchlist and alert rule.
4. Trigger evaluate alerts and show notification events.
5. Show `/api/ai-ml/profile` to prove model metadata and readiness.
6. Export report and conclude with business impact.

---

# Conclusion

- This project transforms raw news data into actionable intelligence.
- It is technically strong, practically useful, and presentation-ready for final year evaluation.
- It demonstrates both engineering depth and AI/ML application maturity.