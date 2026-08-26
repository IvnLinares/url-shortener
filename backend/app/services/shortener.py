import re

from nanoid import generate
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.link import Link

SLUG_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
SLUG_SIZE = 7
CUSTOM_SLUG_RE = re.compile(r"^[a-zA-Z0-9_-]{3,32}$")


class SlugTakenError(Exception):
    pass


class InvalidSlugError(Exception):
    pass


async def slug_exists(db: AsyncSession, slug: str) -> bool:
    result = await db.execute(select(Link.id).where(Link.slug == slug))
    return result.scalar_one_or_none() is not None


async def generate_unique_slug(db: AsyncSession) -> str:
    for _ in range(5):
        candidate = generate(SLUG_ALPHABET, SLUG_SIZE)
        if not await slug_exists(db, candidate):
            return candidate
    raise RuntimeError("Could not generate a unique slug, please retry")


async def resolve_slug(db: AsyncSession, custom_slug: str | None) -> str:
    if custom_slug is None:
        return await generate_unique_slug(db)

    if not CUSTOM_SLUG_RE.match(custom_slug):
        raise InvalidSlugError(
            "Custom slug must be 3-32 characters: letters, numbers, '-' or '_'"
        )
    if await slug_exists(db, custom_slug):
        raise SlugTakenError(f"Slug '{custom_slug}' is already taken")
    return custom_slug
