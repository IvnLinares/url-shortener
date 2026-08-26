from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.click import Click
from app.models.link import Link
from app.services.analytics import parse_device_and_browser
from app.services.geolocation import lookup_ip

router = APIRouter()


@router.get("/{slug}")
async def redirect_to_original(slug: str, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Link).where(Link.slug == slug))
    link = result.scalar_one_or_none()
    if link is None:
        raise HTTPException(status_code=404, detail="Short link not found")

    if link.expires_at is not None and link.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=410, detail="This short link has expired")

    ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    referrer = request.headers.get("referer")
    device_type, browser = parse_device_and_browser(user_agent)
    country, city = await lookup_ip(ip)

    click = Click(
        link_id=link.id,
        ip=ip,
        user_agent=user_agent,
        referrer=referrer,
        device_type=device_type,
        browser=browser,
        country=country,
        city=city,
    )
    db.add(click)
    await db.commit()

    return RedirectResponse(url=link.original_url, status_code=302)
