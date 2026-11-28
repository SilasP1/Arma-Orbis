from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class CountryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    name: str
    slug: str
    iso2: str | None
    synthetic: bool


class EventOut(BaseModel):
    id: UUID
    slug: str
    title: str
    summary: str
    category: str
    location_label: str | None
    occurred_at: datetime | None
    date_precision: str
    verification_status: str
    synthetic: bool


class EventPage(BaseModel):
    items: list[EventOut]
    total: int
    limit: int
    offset: int
