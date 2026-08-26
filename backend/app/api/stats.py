from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.session import get_db
from app.models.link import Link
from app.schemas import LinkStats, LinkSummary
from app.services.analytics import get_click_count, get_link_stats

router = APIRouter(prefix="/api")


@router.get("/links", response_model=list[LinkSummary])
async def list_links(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Link).order_by(Link.created_at.desc()))
    links = result.scalars().all()

    summaries = []
    for link in links:
        click_count = await get_click_count(db, link.id)
        summaries.append(
            LinkSummary(
                slug=link.slug,
                short_url=f"{settings.base_url}/{link.slug}",
                original_url=link.original_url,
                created_at=link.created_at,
                expires_at=link.expires_at,
                click_count=click_count,
            )
        )
    return summaries


@router.get("/links/{slug}/stats", response_model=LinkStats)
async def link_stats(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Link).where(Link.slug == slug))
    link = result.scalar_one_or_none()
    if link is None:
        raise HTTPException(status_code=404, detail="Short link not found")

    stats = await get_link_stats(db, link)
    return LinkStats(**stats)
