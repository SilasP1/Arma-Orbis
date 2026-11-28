import logging

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Country, Event
from app.schemas import CountryOut, EventOut, EventPage

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger(__name__)
app = FastAPI(
    title="Arma Orbis API", version="0.0.1", description="Source-aware public intelligence data API"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok", "service": "arma-orbis-api"}


@app.get("/ready", tags=["system"])
def readiness(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ready", "database": "connected"}
    except Exception as exc:
        logger.exception("Readiness check failed")
        raise HTTPException(
            status_code=503,
            detail={"code": "database_unavailable", "message": "Database is unavailable"},
        ) from exc


@app.get("/api/v1/countries", response_model=list[CountryOut], tags=["countries"])
def list_countries(
    db: Session = Depends(get_db),
    limit: int = Query(100, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    return db.scalars(select(Country).order_by(Country.name).limit(limit).offset(offset)).all()


@app.get("/api/v1/events", response_model=EventPage, tags=["events"])
def list_events(
    db: Session = Depends(get_db),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    category: str | None = Query(None, max_length=60),
    verification_status: str | None = Query(None, max_length=30),
):
    # Public visibility is enforced in SQL; restricted records never enter the response model.
    query = select(Event).where(Event.is_public.is_(True))
    count_query = select(func.count()).select_from(Event).where(Event.is_public.is_(True))
    if category:
        query = query.where(Event.category == category)
        count_query = count_query.where(Event.category == category)
    if verification_status:
        query = query.where(Event.verification_status == verification_status)
        count_query = count_query.where(Event.verification_status == verification_status)
    items = db.scalars(
        query.order_by(Event.occurred_at.desc().nullslast()).limit(limit).offset(offset)
    ).all()
    return EventPage(
        items=[EventOut.model_validate(item, from_attributes=True) for item in items],
        total=db.scalar(count_query) or 0,
        limit=limit,
        offset=offset,
    )


@app.get("/api/v1/search", tags=["search"])
def search(
    q: str = Query(min_length=2, max_length=100),
    db: Session = Depends(get_db),
    limit: int = Query(10, ge=1, le=50),
):
    # Values are bound by SQLAlchemy; only public events are searchable.
    pattern = f"%{q.strip()}%"
    events = db.scalars(
        select(Event)
        .where(
            Event.is_public.is_(True), (Event.title.ilike(pattern) | Event.summary.ilike(pattern))
        )
        .order_by(Event.occurred_at.desc().nullslast())
        .limit(limit)
    ).all()
    countries = db.scalars(
        select(Country).where(Country.name.ilike(pattern)).order_by(Country.name).limit(limit)
    ).all()
    return {
        "query": q.strip(),
        "groups": {
            "events": [
                {
                    "id": str(event.id),
                    "slug": event.slug,
                    "title": event.title,
                    "verification_status": event.verification_status,
                    "synthetic": event.synthetic,
                }
                for event in events
            ],
            "countries": [
                {
                    "id": str(country.id),
                    "slug": country.slug,
                    "title": country.name,
                    "synthetic": country.synthetic,
                }
                for country in countries
            ],
            "organizations": [],
            "companies": [],
            "equipment": [],
            "procurement": [],
        },
    }
