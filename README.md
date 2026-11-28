# Arma Orbis

**Public Geopolitical and Defense Industry Atlas**

Arma Orbis is a source-aware platform concept for exploring public geopolitical developments, institutions, programs, procurement, industry relationships, and economic context. The current website is a static interface prototype. **All displayed records are invented synthetic examples, not real reporting.**

## Current status

- Implemented: responsive workspace; synchronized map and list views; grouped search across synthetic entity types; connected synthetic country, technology, branch, organization, company, program, opportunity, contract, and event examples; user-built atlas focus, pins, comparisons, undo, URL context, and browser-local saved atlases; methodology page; FastAPI health/readiness/country/event endpoints; PostgreSQL/PostGIS schema and starter migration; optional PostHog initialization; Docker Compose; CI and GitHub Pages workflows; and policy documentation.
- Not yet implemented: live source ingestion, production datasets, verified F-20 program records, external account sync, authentication, real saved workspaces, live source-linked verification, historical query interface, and production API deployment.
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

The website uses bundled synthetic records; its atlas relationships and search do not query the API. Saved atlases are stored in the current browser only. The database contains a small starter schema. The map depends on an external OpenFreeMap style and OpenStreetMap data attribution. There is no live intelligence feed, real contract data, or investment analysis.
