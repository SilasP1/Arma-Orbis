# Arma Orbis

**Public Geopolitical and Defense Industry Atlas**

Arma Orbis is a source-aware platform concept for exploring public geopolitical developments, institutions, programs, procurement, industry relationships, and economic context. The current website is a static interface prototype. It includes a **sourced historical demo** for Northrop's F-20 Tigershark program, a sourced public-reference set for the Army's xTech|Kinetic Reach competition, and separate, explicitly synthetic interface fixtures. It is not a live intelligence feed.

## Current status

- Implemented: responsive workspace; synchronized map and list views; grouped search across sourced and synthetic records; F-20 program overview, evidence-linked timeline, approximate historical map pins, procurement history, role-aware entity links and six transparent filters; xTech|Kinetic Reach competition page and linked company participation, submission, and separate cash-prize records for all 15 publicly named finalists; standalone entity and record pages; source-linked public program references for SBIR/STTR, Army xTech, AFWERX, DIU CSO, and DARPA opportunities; a U.S. federal organization directory covering the three government branches and selected defense departments, services, agencies, innovation offices, and government research laboratories; browse facets for program pathways, organization types, company roles, and procurement record types; user-built atlas focus, pins, watching, comparisons, undo, URL context, and browser-local saved atlases; methodology page; FastAPI health/readiness/country/event endpoints; PostgreSQL/PostGIS schema and starter migration; optional PostHog initialization; Docker Compose; CI and GitHub Pages workflows; and policy documentation.
- Not yet implemented: live source ingestion, complete program or opportunity listings, complete U.S. government organization coverage, production dataset coverage, external account sync, authentication, server-synced saved workspaces, automated source verification, historical knowledge-time queries, or production API deployment. The xTech|Kinetic Reach public record identifies 15 finalists and five $150,000 prize winners; it does not publish the complete applicant roster or all white papers, which the competition page describes as privileged information. Its follow-on SBIR proposal window is shown separately from competition prizes and procurement awards. Other public program and organization entries are directory references only; they do not indicate active solicitations or current procurement activity. The F-20 page is a historical research demo, not comprehensive intelligence or a live product feed.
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

The website uses bundled versioned F-20 historical and xTech|Kinetic Reach public-reference seeds alongside separate synthetic fixtures; atlas search and relationships do not query the API. Saved atlases are stored in the current browser only. The database contains a small starter schema and does not ingest the bundled seeds. The map depends on an external OpenFreeMap style and OpenStreetMap data attribution. There is no live intelligence feed or investment analysis.
