from collections import Counter
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from user_agents import parse as parse_ua

from app.models.click import Click
from app.models.link import Link


def parse_device_and_browser(user_agent: str | None) -> tuple[str, str]:
    if not user_agent:
        return "unknown", "unknown"
    ua = parse_ua(user_agent)
    if ua.is_mobile:
        device = "mobile"
    elif ua.is_tablet:
        device = "tablet"
    elif ua.is_pc:
        device = "desktop"
    else:
        device = "other"
    browser = ua.browser.family or "unknown"
    return device, browser


async def get_click_count(db: AsyncSession, link_id: int) -> int:
    result = await db.execute(select(func.count(Click.id)).where(Click.link_id == link_id))
    return result.scalar_one()


async def get_link_stats(db: AsyncSession, link: Link) -> dict:
    result = await db.execute(select(Click).where(Click.link_id == link.id))
    clicks = list(result.scalars().all())

    clicks_by_day: Counter[str] = Counter()
    referrers: Counter[str] = Counter()
    devices: Counter[str] = Counter()
    browsers: Counter[str] = Counter()
    countries: Counter[str] = Counter()

    for click in clicks:
        day_key = click.timestamp.date().isoformat() if isinstance(click.timestamp, datetime) else str(click.timestamp)
        clicks_by_day[day_key] += 1
        referrers[click.referrer or "direct"] += 1
        devices[click.device_type or "unknown"] += 1
        browsers[click.browser or "unknown"] += 1
        if click.country:
            countries[click.country] += 1

    return {
        "slug": link.slug,
        "original_url": link.original_url,
        "created_at": link.created_at,
        "total_clicks": len(clicks),
        "clicks_by_day": dict(sorted(clicks_by_day.items())),
        "top_referrers": referrers.most_common(10),
        "devices": dict(devices),
        "browsers": dict(browsers),
        "countries": dict(countries),
    }
