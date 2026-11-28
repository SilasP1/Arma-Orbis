# Temporal model

The schema separates `occurred_at` / `occurred_end_at` (event time), `reported_at` (public report time), `ingested_at` (system knowledge time), and `valid_from` / `valid_until` (when an assertion is considered valid). `last_verified_at` records a later verification action. All timestamps are timezone-aware and should be written in UTC.

`date_precision` records whether an event date is known to day, month, year, or remains unknown. Do not manufacture precision. The current API does not yet offer historical knowledge-time query parameters; preserve these fields so that feature can be implemented without overwriting history.
