from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/url_shortener"
    base_url: str = "http://localhost:8000"
    frontend_origin: str = "http://localhost:5173"
    rate_limit_shorten: str = "10/minute"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
