import httpx

LOCAL_IPS = {"127.0.0.1", "localhost", "::1", "testclient"}


async def lookup_ip(ip: str | None) -> tuple[str | None, str | None]:
    """Returns (country, city) for a public IP, or (None, None) for local/unknown IPs."""
    if not ip or ip in LOCAL_IPS:
        return None, None

    try:
        async with httpx.AsyncClient(timeout=2.0) as client:
            resp = await client.get(
                f"http://ip-api.com/json/{ip}", params={"fields": "status,country,city"}
            )
            data = resp.json()
            if data.get("status") == "success":
                return data.get("country"), data.get("city")
    except (httpx.HTTPError, ValueError):
        pass
    return None, None
