# Data model

The initial database holds `countries`, `events`, `sources`, `claims`, and `claim_evidence`. UUID primary keys provide stable internal identifiers. Country slugs and event slugs are unique. Claim evidence has a unique claim/source pair. Foreign keys use cascading deletion for dependent claims and restrictive deletion for sources referenced by evidence.

Events record category, summary, location label, optional PostGIS point, event/report/ingestion/validity timestamps, date precision, verification status, synthetic status, and public status. This is a starter model only; programs, companies, procurement, organizations, and financial observations remain roadmap work.

The event geometry column must only receive approved coarse public or historical coordinates. Do not use it for operational tracking.
