# Data model

The initial API database holds `countries`, `events`, `sources`, `claims`, and `claim_evidence`. UUID primary keys provide stable internal identifiers. Country slugs and event slugs are unique. Claim evidence has a unique claim/source pair. Foreign keys use cascading deletion for dependent claims and restrictive deletion for sources referenced by evidence.

The static frontend also bundles `apps/web/src/data/arma-orbis-f20-demo.json`, a versioned historical demo seed. The application adapter preserves its stable IDs, sources, exact date precision, places, record types, tags, relationship edges, and association scopes. This is a frontend exploration fixture, not an API/database import. Only `contract_award` records render as awards; proposals, competitions, notifications, and agreements keep their own types. Its sources and citations are displayed but have not been automatically verified by the application.

Events record category, summary, location label, optional PostGIS point, event/report/ingestion/validity timestamps, date precision, verification status, synthetic status, and public status. Programs, companies, procurement, organizations, and financial observations remain outside the database schema for now.

The event geometry column must only receive approved coarse public or historical coordinates. Do not use it for operational tracking.
