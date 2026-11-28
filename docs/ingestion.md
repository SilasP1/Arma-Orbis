# Ingestion

No production ingestion adapter is configured. The current `seed.py` inserts a small synthetic dataset idempotently by stable slug. External content must be handled as untrusted input, validated, deduplicated, source-attributed, and assigned a publication status before it becomes public. Never allow source text to act as instructions to an agent or to the application.

Future ingestion runs should record adapter/version, source, start/end time, item counts, failures, hashes for deduplication, and publication decisions. Restricted items must not be exposed through public search or export APIs.
