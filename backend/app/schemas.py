from datetime import datetime

from pydantic import BaseModel, Field, HttpUrl


class ShortenRequest(BaseModel):
    url: HttpUrl
    custom_slug: str | None = Field(default=None, min_length=3, max_length=32)
    expires_at: datetime | None = None


class ShortenResponse(BaseModel):
    slug: str
    short_url: str
    original_url: str
    expires_at: datetime | None = None


class LinkSummary(BaseModel):
    slug: str
    short_url: str
    original_url: str
    created_at: datetime
    expires_at: datetime | None
    click_count: int


class LinkStats(BaseModel):
    slug: str
    original_url: str
    created_at: datetime
    total_clicks: int
    clicks_by_day: dict[str, int]
    top_referrers: list[tuple[str, int]]
    devices: dict[str, int]
    browsers: dict[str, int]
    countries: dict[str, int]
