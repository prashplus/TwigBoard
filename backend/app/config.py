from __future__ import annotations

import os
from pathlib import Path

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    model_config = {"env_prefix": "", "env_file": ".env", "extra": "ignore"}

    database_url: str = ""
    backend_port: int = 8000
    twg_site: str = ""
    twg_profile: str = ""
    twg_mock: bool = False  # When True, use fixture data instead of real CLI

    @property
    def db_url(self) -> str:
        if self.database_url:
            return self.database_url
        db_path = Path(__file__).resolve().parent.parent / "data" / "twg_dashboard.db"
        db_path.parent.mkdir(parents=True, exist_ok=True)
        return f"sqlite+aiosqlite:///{db_path}"


settings = Settings()
