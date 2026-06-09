# Raja Club Athletic — First Team Platform

[![Portfolio](https://img.shields.io/badge/Built%20by-Ayoub%20Elkhoms-gold)](https://github.com/devilwolf1/ayoub-portfolio)
[![Stack](https://img.shields.io/badge/Stack-Django%20%2B%20React-green)]()

Professional squad management, president governance, and AI decision support for coaching staff evaluation and player recruitment.

**Portfolio showcase:** Visit `/welcome` when running the frontend for the public landing page.

## Stack

- **Backend:** Django 5 + Django REST Framework + SimpleJWT (`backend/`)
- **Frontend:** React 19 (Create React App) (`backend/frontend/`)
- **Database:** SQLite (development)

## Quick start

### 1. Backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_raja
python manage.py seed_rbac_demo
python manage.py seed_transfer_targets
python manage.py runserver
```

API base: `http://localhost:8000/api/core/`

### 2. Frontend

```bash
cd backend/frontend
npm install
cp .env.example .env
npm start
```

- **Landing page:** `http://localhost:3000/welcome`
- **App login:** `http://localhost:3000/login`

## Demo accounts

| Username  | Password     | Role (JWT)  |
|-----------|--------------|-------------|
| president | president123 | president   |
| director  | director123  | president   |
| staff     | staff123     | staff       |
| coach     | coach123     | coach       |

Hide demo hints on login: set `REACT_APP_SHOW_DEMO_LOGIN=false` in `backend/frontend/.env`.

## Key features

- **President desk** — AI coaching staff evaluation (keep vs recruit), decision queue, financials (RBAC), RAG on club documents, board PDF
- **Staff command** — Player hire AI, tactical briefings
- **Transfers** — Scouting targets from API + hire recommendations
- **RBAC** — Coaches read-only on squad mutations; president approves decisions
- **Public landing** — Portfolio-ready showcase page at `/welcome`

## Environment variables

See `backend/.env.example` and `backend/frontend/.env.example`.

Optional: `OPENAI_API_KEY` for RAG answers (retrieval works offline without it).

## Production notes

- Set `DJANGO_DEBUG=false`, `DJANGO_SECRET_KEY`, and `CORS_ALLOWED_ORIGINS`
- Set `REACT_APP_SHOW_DEMO_LOGIN=false`
- Replace SQLite with PostgreSQL before multi-user deployment
- Financial figures are **indicative demo data** until ERP integration

## API highlights

| Endpoint | Purpose |
|----------|---------|
| `GET /api/core/performances/?team_id=1` | Team performance trend (dashboard chart) |
| `GET /api/core/top-scorers/?team_id=1` | Top goal scorers |
| `GET /api/core/transfer-targets/` | Scouting shortlist |
| `GET /api/core/ai/coaching-staff-evaluation/1/` | President staff verdict |
| `POST /api/core/ai/player-hire-recommendation/` | Staff hire scoring |

## RBAC

- **Coach:** read-only on squad, transfers, formations, matches
- **Staff:** full squad + scouting mutations; can queue decisions
- **President / director:** approvals, financials, board PDF

## Tests

```bash
cd backend && python manage.py test
cd backend/frontend && npm test -- --watchAll=false
```

Includes RBAC tests (coach blocked from creating players) and decision-support AI tests.

## Author

**Ayoub Elkhoms** — [Portfolio](https://github.com/devilwolf1/ayoub-portfolio) · [GitHub](https://github.com/devilwolf1)
