# Architecture

Arma Orbis currently uses a compact monorepo: a Next.js client, a versioned FastAPI REST API, and PostgreSQL/PostGIS. Docker Compose starts local services. The web prototype is statically exported. It bundles the sourced F-20 historical seed and separate synthetic map examples; the historical map pins are approximate, and neither source is fetched from the API. API-backed public map data should replace these fixtures only after publication filtering is implemented and tested.

The API exposes health and readiness separately. Readiness verifies the database connection. Public event queries always include `is_public = true` at the SQL layer. PostgreSQL is the source of truth; the frontend must not be treated as an access-control boundary.

Authentication is not enabled in this phase. API write routes are absent. Future administrative ingestion must be separated from public read endpoints and require explicit authorization.

## Runtime

`web → api → PostgreSQL/PostGIS`. MapLibre loads a replaceable style URL, with OpenFreeMap as the local default. PostHog initializes only when a public key is supplied; autocapture and session recording are disabled.
