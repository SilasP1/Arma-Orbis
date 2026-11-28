# API

The API is FastAPI under `/api/v1` with generated OpenAPI docs at `/docs`.

- `GET /health`: process health.
- `GET /ready`: database readiness check.
- `GET /api/v1/countries?limit=&offset=`: paginated country reference records.
- `GET /api/v1/events?limit=&offset=&category=&verification_status=`: paginated public events only.

Pagination bounds are validated. Event public visibility is enforced by the database query. The current API is read-only. Authentication, broader search, administrative boundaries, and rate limiting require further work before any hosted release.
