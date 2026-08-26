from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.rate_limit import limiter
from app.db.session import get_db
from app.models.link import Link
from app.schemas import ShortenRequest, ShortenResponse
from app.services.shortener import InvalidSlugError, SlugTakenError, resolve_slug

router = APIRouter()


@router.post("/shorten", response_model=ShortenResponse)
@limiter.limit(settings.rate_limit_shorten)
async def shorten_url(request: Request, payload: ShortenRequest, db: AsyncSession = Depends(get_db)):
    try:
        slug = await resolve_slug(db, payload.custom_slug)
    except InvalidSlugError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except SlugTakenError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    link = Link(slug=slug, original_url=str(payload.url), expires_at=payload.expires_at)
    db.add(link)
    await db.commit()
    await db.refresh(link)

    return ShortenResponse(
        slug=link.slug,
        short_url=f"{settings.base_url}/{link.slug}",
        original_url=link.original_url,
        expires_at=link.expires_at,
    )
