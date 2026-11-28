# Security

Local credentials in Compose and `.env.example` are development-only. Never expose them in deployed environments. Secrets belong in environment configuration or a secret manager and must not be committed.

Current controls include request validation through FastAPI/Pydantic, SQLAlchemy parameterization, explicit CORS origins, read-only public endpoints, database-level filtering of non-public events, and optional analytics with autocapture/session recording disabled. No authenticated administrative interface exists yet.

Before deployment add authentication and authorization for administrative actions, rate limiting, audit logging, dependency scanning, backup and restore procedures, security headers, and tests for restricted data leakage.
