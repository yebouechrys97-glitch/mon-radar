#!/usr/bin/env python3
"""Read-only adapter for official Greenhouse Job Board API boards."""

from __future__ import annotations

import hashlib
import html
import json
import re
import unicodedata
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


API_HOST = "boards-api.greenhouse.io"
MAX_RESPONSE_BYTES = 4_000_000
MAX_JOB_DESCRIPTION_CHARS = 900
MAX_AGE_DAYS = 60
USER_AGENT = "MonRadar/0.2 (+public Greenhouse Job Board API)"
BOARD_TOKEN_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,100}$")


def plain_text(value: object) -> str:
    if not isinstance(value, str):
        return ""
    decoded = html.unescape(value)
    text = re.sub(r"<[^>]*>", " ", decoded)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()[:MAX_JOB_DESCRIPTION_CHARS]


def infer_cities(place: str, configured_cities: list, taxonomy: dict) -> list[str]:
    normalized = unicodedata.normalize("NFD", place.casefold())
    normalized = "".join(char for char in normalized if unicodedata.category(char) != "Mn")
    normalized = normalized.replace("’", "'")
    allowed = set(taxonomy.get("cities", []))
    if "abidjan" in normalized:
        return ["Abidjan"] if "Abidjan" in allowed else ["À vérifier"]
    if "ivory coast" in normalized or "cote d ivoire" in normalized or "cote d'ivoire" in normalized:
        return ["Partout en Côte d’Ivoire"] if "Partout en Côte d’Ivoire" in allowed else ["À vérifier"]
    for city in allowed:
        normalized_city = unicodedata.normalize("NFD", city.casefold())
        normalized_city = "".join(char for char in normalized_city if unicodedata.category(char) != "Mn")
        if city not in {"À vérifier", "À distance", "Partout en Côte d’Ivoire", "International"} and normalized_city in normalized:
            return [city]
    return ["À vérifier"]


def location_is_allowed(place: str, board: dict, taxonomy: dict) -> bool:
    if board.get("includeUnknownLocations") is True:
        return True
    return "À vérifier" not in infer_cities(place, board.get("cities", []), taxonomy)


def validate_board(config: dict) -> str:
    token = str(config.get("boardToken", "")).strip()
    if not BOARD_TOKEN_PATTERN.fullmatch(token):
        raise ValueError("Le jeton de tableau Greenhouse n’est pas un identifiant sûr.")
    official_url = str(config.get("officialCareersUrl", "")).strip()
    if not re.match(r"^https://[A-Za-z0-9.-]+(?:/[A-Za-z0-9._~/?#=&%-]*)?$", official_url):
        raise ValueError("Chaque tableau doit être lié à une URL officielle HTTPS.")
    return token


def fetch_jobs(token: str) -> list[dict]:
    url = f"https://{API_HOST}/v1/boards/{token}/jobs?content=true"
    request = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urlopen(request, timeout=20) as response:
        data = response.read(MAX_RESPONSE_BYTES + 1)
    if len(data) > MAX_RESPONSE_BYTES:
        raise ValueError("La réponse Greenhouse dépasse la taille maximale autorisée.")
    payload = json.loads(data.decode("utf-8"))
    jobs = payload.get("jobs")
    if not isinstance(jobs, list):
        raise ValueError("La réponse Greenhouse ne contient pas une liste jobs.")
    return jobs


def make_record(job: dict, board: dict, taxonomy: dict) -> dict | None:
    title = plain_text(job.get("title"))
    link = str(job.get("absolute_url", "")).strip()
    job_id = job.get("id")
    if not title or not isinstance(job_id, int):
        return None
    job_url = re.fullmatch(r"https://(?:job-boards(?:\.eu)?|boards)\.greenhouse\.io/[^/]+/jobs/\d+(?:\?[^#]*)?", link)
    if not job_url:
        return None

    published = str(job.get("first_published", "")).strip()
    published_at = ""
    if published:
        try:
            published_at = datetime.fromisoformat(published.replace("Z", "+00:00")).astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        except ValueError:
            published_at = ""

    location = job.get("location")
    place = plain_text(location.get("name")) if isinstance(location, dict) else ""
    departments = job.get("departments")
    track = ""
    if isinstance(departments, list) and departments:
        names = [plain_text(department.get("name")) for department in departments if isinstance(department, dict)]
        track = ", ".join(name for name in names if name)[:100]

    domains = [value for value in board.get("domains", []) if value in taxonomy.get("domains", [])]
    cities = infer_cities(place, board.get("cities", []), taxonomy)
    identity = hashlib.sha256(f"greenhouse:{board['boardToken']}:{job_id}".encode("utf-8")).hexdigest()[:20]
    source = plain_text(board.get("name"))[:100]
    return {
        "id": f"greenhouse-{identity}",
        "type": "Emploi",
        "feedType": "Emploi",
        "title": title[:220],
        "company": source,
        "source": source,
        "link": link,
        "place": place[:100] if place else "Lieu à vérifier",
        "mode": "À vérifier",
        "track": track or "Emploi",
        "level": "À vérifier sur la source",
        "domains": domains or ["Autre"],
        "cities": cities or ["À vérifier"],
        "requiredLevel": "À vérifier",
        "terms": [term[:60] for term in board.get("terms", []) if isinstance(term, str)][:24],
        "description": plain_text(job.get("content")) if isinstance(job.get("content"), str) else "",
        "summaryPoints": [],
        "publishedAt": published_at,
        "deadline": "",
        "officialCareersUrl": str(board.get("officialCareersUrl", "")).strip(),
    }


def collect_greenhouse(boards: list[dict], taxonomy: dict) -> tuple[list[dict], list[str]]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=MAX_AGE_DAYS)
    records: list[dict] = []
    errors: list[str] = []
    for board in boards:
        name = str(board.get("name", "Employeur sans nom")).strip()
        try:
            token = validate_board(board)
            jobs = fetch_jobs(token)
            for job in jobs:
                record = make_record(job, board, taxonomy)
                if not record:
                    continue
                if not location_is_allowed(record["place"], board, taxonomy):
                    continue
                published = record.get("publishedAt")
                if published:
                    try:
                        if datetime.fromisoformat(published.replace("Z", "+00:00")) < cutoff:
                            continue
                    except ValueError:
                        pass
                records.append(record)
        except (HTTPError, URLError, TimeoutError, OSError, json.JSONDecodeError, ValueError) as exc:
            errors.append(f"{name}: {exc}")
    return records, errors
