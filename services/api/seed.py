"""Insert clearly synthetic interface examples; safe to run repeatedly."""

from datetime import UTC, datetime

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Country, Event

COUNTRIES = [
    ("Example Republic", "example-republic", "XR"),
    ("Demo Federation", "demo-federation", "DF"),
]
EVENTS = [
    (
        "regional-energy-forum-demo",
        "Regional energy policy forum",
        "Synthetic event used to demonstrate the source assessment workflow.",
        "Policy",
        "North Atlantic (synthetic)",
        datetime(2026, 11, 26, tzinfo=UTC),
    ),
    (
        "maritime-resilience-workshop-demo",
        "Maritime resilience workshop",
        "Synthetic example for map layers and timeline filtering.",
        "Geopolitical",
        "Western Pacific (synthetic)",
        datetime(2026, 11, 24, tzinfo=UTC),
    ),
]

with SessionLocal.begin() as db:
    for name, slug, iso2 in COUNTRIES:
        if not db.scalar(select(Country).where(Country.slug == slug)):
            db.add(Country(name=name, slug=slug, iso2=iso2, synthetic=True))
    for slug, title, summary, category, location, occurred_at in EVENTS:
        if not db.scalar(select(Event).where(Event.slug == slug)):
            db.add(
                Event(
                    slug=slug,
                    title=title,
                    summary=summary,
                    category=category,
                    location_label=location,
                    occurred_at=occurred_at,
                    date_precision="day",
                    verification_status="synthetic",
                    synthetic=True,
                    is_public=True,
                )
            )
print("Synthetic demonstration records are present.")
