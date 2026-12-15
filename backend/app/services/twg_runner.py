"""Low-level async wrapper around the `twg` CLI binary."""
from __future__ import annotations

import asyncio
import json
import shutil
from dataclasses import dataclass, field
from typing import Any

from app.config import settings

TWG_BIN = "twg"


@dataclass
class TwgResult:
    ok: bool
    data: Any = None
    error: str = ""
    raw: str = ""


def _base_args() -> list[str]:
    args: list[str] = []
    if settings.twg_site:
        args += ["--site", settings.twg_site]
    return args


def is_twg_installed() -> bool:
    return shutil.which(TWG_BIN) is not None


async def run_twg(*args: str, timeout: float = 120) -> TwgResult:
    """Execute a twg command and return parsed JSON result."""
    cmd = [TWG_BIN] + _base_args() + list(args) + ["-o", "json", "--output-summary", "none"]

    try:
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout_bytes, stderr_bytes = await asyncio.wait_for(
            proc.communicate(), timeout=timeout
        )
    except asyncio.TimeoutError:
        return TwgResult(ok=False, error="twg command timed out")
    except FileNotFoundError:
        return TwgResult(ok=False, error="twg binary not found on PATH")

    stdout = stdout_bytes.decode("utf-8", errors="replace").strip()
    stderr = stderr_bytes.decode("utf-8", errors="replace").strip()

    if proc.returncode != 0:
        return TwgResult(ok=False, error=stderr or stdout or f"exit code {proc.returncode}", raw=stdout)

    if not stdout:
        return TwgResult(ok=True, data=[], raw="")

    try:
        data = json.loads(stdout)
    except json.JSONDecodeError:
        return TwgResult(ok=False, error=f"Invalid JSON from twg: {stdout[:200]}", raw=stdout)

    # Handle twg error envelopes
    if isinstance(data, dict) and data.get("ok") is False:
        return TwgResult(ok=False, error=data.get("error", "Unknown twg error"), raw=stdout)

    return TwgResult(ok=True, data=data, raw=stdout)


async def check_auth() -> TwgResult:
    """Check twg authentication status via `twg auth profile list`."""
    result = await run_twg("auth", "profile", "list", timeout=15)
    if not result.ok:
        return result

    # Inspect the profile list for at least one valid profile
    data = result.data
    profiles = []
    if isinstance(data, dict):
        profiles = data.get("data", {}).get("profiles", [])

    if not profiles:
        return TwgResult(ok=False, error="No twg login profiles found. Run: twg login")

    # Check if any profile has a valid mapping
    valid = any(
        (p.get("mappingCheck", {}).get("status") == "valid")
        for p in profiles
    )
    if not valid:
        return TwgResult(ok=False, error="No valid twg profile found. Run: twg login --force")

    return TwgResult(ok=True, data=data)
