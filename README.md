# Arma Orbis

**Global Military, Geopolitical & Defense Market Intelligence**

Arma Orbis is a source-aware intelligence platform concept for connecting public geopolitical events, institutions, procurement, industrial relationships, and economic effects. This repository currently contains an early V0.0 foundation and a local interface prototype. **All displayed observations are synthetic examples, not real reporting.**

## Current status

- Implemented: dark application shell, responsive navigation, MapLibre atlas with clustered synthetic event markers, event list/detail, country examples, methodology page, FastAPI health/readiness/country/event endpoints, PostgreSQL/PostGIS schema and initial migration, idempotent synthetic seed, optional PostHog initialization, Docker Compose, CI starter, and core policy documentation.
- Not yet implemented: live source ingestion, production data, most domain entities, full search, complete route content, authentication, account controls, full verification workflows, historical query UI, and operational deployment.
- No live or precise military tracking is present.

## Stack

- Web: Next.js, React, TypeScript, Tailwind CSS, MapLibre GL JS.
- API: Python, FastAPI, Pydantic, SQLAlchemy, Alembic, Psycopg.
- Database: PostgreSQL with PostGIS.
- Analytics: optional PostHog, off when no key is set.

## Run locally

Requirements: Docker Compose, Node.js 22+, and npm 10+.

```sh
cp .env.example .env
docker compose up --build
```

Open `http://localhost:3000`. The API is at `http://localhost:8000`; interactive API documentation is at `/docs`. The API container migrates and seeds the local database on startup. Seed records are fictional and repeatable.

For frontend-only development, run `npm ci` then `npm run dev` in the repository root. For API-only development, install `services/api/requirements.txt`, set `DATABASE_URL`, then run `uvicorn app.main:app --reload` from `services/api`.

## Database commands

```sh
cd services/api
alembic upgrade head
python seed.py
```

Create a migration with `alembic revision --autogenerate -m "describe change"`, inspect it manually, then test upgrade and downgrade.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
cd services/api && ruff check . && pytest
```

The API tests require its Python dependencies. Database-backed checks require a running PostGIS instance and a configured `DATABASE_URL`.

## Environment

Copy `.env.example` to `.env`. The defaults are for local development only. Never use them in a hosted environment. Map tiles use OpenFreeMap's public style by default and require network access; set `NEXT_PUBLIC_MAP_STYLE_URL` to a compatible provider if needed. Set PostHog variables only when analytics are desired.

## Repository map

- `apps/web`: Next.js frontend and atlas.
- `services/api`: FastAPI service, SQLAlchemy models, migration, and synthetic seed.
- `database`: future shared SQL/data assets.
- `docs`: architecture, data rules, policy, and operations.
- `infrastructure`: deployment configuration as it is introduced.

## Known limitations

The current UI uses bundled synthetic events rather than the API for its map markers. The database contains only a small starter schema. The map depends on an external OpenFreeMap style and OpenStreetMap data attribution. There is no real intelligence feed or investment analysis.
