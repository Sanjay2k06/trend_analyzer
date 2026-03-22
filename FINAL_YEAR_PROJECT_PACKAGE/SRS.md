# Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose
This document specifies functional and non-functional requirements for the AI News Sentiment Intelligence Platform.

### 1.2 Scope
The platform enables users to analyze sentiment for a keyword, inspect article-level outcomes, monitor trends, and use strategic intelligence tools.

### 1.3 Stakeholders
- Students/Researchers
- Faculty evaluators
- Analysts and product teams

## 2. Overall Description

### 2.1 Product Perspective
A web-based system with a separated frontend and backend architecture.

### 2.2 User Classes
- Guest user: can run analysis and view dashboards.
- Analyst user: can use intelligence module and compare entities/topics.
- Admin (future): manage users/alert channels.

## 3. Functional Requirements

### FR-1 Keyword Analysis
- User enters keyword.
- System fetches relevant news.
- System returns sentiment summary and confidence.

### FR-2 Article Explorer
- User loads latest session articles.
- User can search by title, filter sentiment, and sort by date.

### FR-3 Trends Module
- User selects time window.
- System returns keyword frequency and sentiment timeline.

### FR-4 Session History
- System stores sessions and allows retrieval.

### FR-5 Export
- User can export CSV/JSON for analysis outputs.

### FR-6 Strategic Signal Command Center
- Narrative shift signal
- Cross-source alignment index
- Event timeline
- Scenario projection
- Entity signal map
- Competitive signal matrix
- Smart alert rules
- Insight brief generator
- Signal quality metrics
- Strategic playbooks

### FR-7 Health Monitoring
- Health endpoint reports service state.

## 4. Non-Functional Requirements

### NFR-1 Performance
- Standard API endpoints should respond under 2 seconds for cached/small requests.

### NFR-2 Reliability
- System should remain usable when Redis is unavailable.

### NFR-3 Usability
- Responsive layout for desktop and mobile.
- Consistent input alignment and readable hierarchy.

### NFR-4 Security
- Input validation via Pydantic.
- Safe error handling and no sensitive key exposure.

### NFR-5 Maintainability
- Modular frontend components and backend routes.

## 5. Constraints

- External API limits may affect data volume.
- Model inference latency depends on machine resources.

## 6. Assumptions

- Internet connection is available for external news fetch.
- MongoDB service is running.
