#!/usr/bin/env python3
"""Collect public RSS/Atom entries, extract shared fields, and notify FCM topics."""

from __future__ import annotations

import hashlib
import html
import ipaddress
import json
import os
import re
import socket
import sys
import time
import unicodedata
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser

from ai_extraction import extract_opportunity
from greenhouse_adapter import collect_greenhouse, location_is_allowed


ROOT = Path(__file__).resolve().parents[1]
FEEDS_PATH = ROOT / "feeds.json"
GREENHOUSE_BOARDS_PATH = ROOT / "greenhouse-boards.json"
TAXONOMY_PATH = ROOT / "taxonomy.json"
OUTPUT_PATH = ROOT / "data" / "opportunities.json"
STATE_PATH = ROOT / "data" / "collector-state.json"
INTERNAL_FIELDS = ("feedType", "extractionHash", "extractionVersion", "pushPending", "pushSentTopics")
MAX_FEED_BYTES = 2_000_000
MAX_ROBOTS_BYTES = 256_000
MAX_DESCRIPTION_CHARS = 900
MAX_AGE_DAYS = 60
MAX_EXTRACTIONS_PER_RUN = 20
EXTRACTION_VERSION = "1"
TRACKING_KEYS = {"fbclid", "gclid", "mc_cid", "mc_eid"}
PUSH_CITIES = {"Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro", "Korhogo", "Daloa", "Man", "Gagnoa", "Abengourou", "Grand-Bassam", "À distance", "Partout en Côte d’Ivoire", "International"}
USER_AGENT = "MonRadar/0.2 (+public RSS opportunity monitor)"


class TextOnly(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        if data.strip():
            self.parts.append(data.strip())


def plain_text(value: str) -> str:
    parser = TextOnly()
    try:
        parser.feed(value)
        text = " ".join(parser.parts)
    except Exception:
        text = re.sub(r"<[^>]*>", " ", value)
    return html.unescape(re.sub(r"\s+", " ", text)).strip()[:MAX_DESCRIPTION_CHARS]


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].split(":")[-1].lower()


def child_text(node: ET.Element, *names: str) -> str:
    wanted = {name.lower() for name in names}
    for child in node.iter():
        if child is node or local_name(child.tag) not in wanted:
            continue
        if child.text and child.text.strip():
            return child.text.strip()
        if local_name(child.tag) == "link":
            href = child.attrib.get("href")
            if href:
                return href.strip()
    return ""


def canonical_url(value: str) -> str:
    parts = urlsplit(value.strip())
    if parts.scheme.lower() not in {"http", "https"} or not parts.hostname:
        return ""
    query = [(key, val) for key, val in parse_qsl(parts.query, keep_blank_values=True)
             if not key.lower().startswith("utm_") and key.lower() not in TRACKING_KEYS]
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path.rstrip("/") or "/", urlencode(query), ""))


def require_public_https(value: str) -> None:
    parts = urlsplit(value)
    if parts.scheme.lower() != "https" or not parts.hostname:
        raise ValueError("L’URL du flux doit utiliser HTTPS.")
    if parts.username or parts.password:
        raise ValueError("L’URL du flux ne doit pas contenir d’identifiant ni de mot de passe.")
    try:
        addresses = {result[4][0] for result in socket.getaddrinfo(parts.hostname, parts.port or 443, type=socket.SOCK_STREAM)}
    except OSError as exc:
        raise ValueError("Le domaine du flux ne peut pas être résolu.") from exc
    if not addresses:
        raise ValueError("Le domaine du flux ne possède pas d’adresse publique.")
    for address in addresses:
        parsed = ipaddress.ip_address(address.split("%", 1)[0])
        if not parsed.is_global:
            raise ValueError("Le domaine du flux doit pointer vers une adresse publique.")


class CheckedRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        require_public_https(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def check_robots(url: str) -> None:
    parts = urlsplit(url)
    robots_url = urlunsplit((parts.scheme, parts.netloc, "/robots.txt", "", ""))
    require_public_https(robots_url)
    request = Request(robots_url, headers={"User-Agent": USER_AGENT, "Accept": "text/plain"})
    opener = build_opener(CheckedRedirects())
    try:
        with opener.open(request, timeout=15) as response:
            data = response.read(MAX_ROBOTS_BYTES + 1)
    except HTTPError as exc:
        if exc.code in {404, 410}:
            return
        raise ValueError(f"robots.txt n’a pas pu être consulté (HTTP {exc.code}).") from None
    if len(data) > MAX_ROBOTS_BYTES:
        raise ValueError("robots.txt dépasse la taille maximale autorisée.")
    parser = RobotFileParser()
    parser.set_url(robots_url)
    parser.parse(data.decode("utf-8", errors="replace").splitlines())
    if not parser.can_fetch(USER_AGENT, url):
        raise ValueError("robots.txt interdit la lecture de ce flux.")


def fetch_feed(url: str) -> bytes:
    require_public_https(url)
    check_robots(url)
    request = Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9",
    })
    opener = build_opener(CheckedRedirects())
    with opener.open(request, timeout=15) as response:
        data = response.read(MAX_FEED_BYTES + 1)
    if len(data) > MAX_FEED_BYTES:
        raise ValueError("Le flux dépasse la taille maximale autorisée (2 Mo).")
    if re.search(rb"<!\s*(?:DOCTYPE|ENTITY)\b", data, re.IGNORECASE):
        raise ValueError("Les déclarations XML DTD/ENTITY ne sont pas acceptées.")
    return data


def published_at(item: ET.Element) -> str:
    raw = child_text(item, "published", "pubdate", "date", "updated", "issued")
    if not raw:
        return ""
    try:
        parsed = parsedate_to_datetime(raw)
    except (TypeError, ValueError, OverflowError):
        try:
            parsed = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        except ValueError:
            return ""
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def extract_deadline(value: str, pattern: str) -> str:
    if not pattern:
        return ""
    match = re.search(pattern, value, re.IGNORECASE)
    if not match:
        return ""
    raw = match.groupdict().get("date") or (match.group(1) if match.lastindex else match.group(0))
    for date_format in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return datetime.strptime(raw.strip(), date_format).date().isoformat()
        except ValueError:
            continue
    return ""


def iter_entries(root: ET.Element) -> list[ET.Element]:
    return [node for node in root.iter() if local_name(node.tag) in {"item", "entry"}]


def make_record(entry: ET.Element, config: dict, taxonomy: dict) -> dict | None:
    title = plain_text(child_text(entry, "title"))
    link = canonical_url(child_text(entry, "link", "guid", "id"))
    if not title or not link:
        return None
    item_type = str(config.get("type", "")).strip()
    if item_type not in taxonomy["types"]:
        raise ValueError(f"Type invalide pour {config.get('name', 'source')!r}.")
    description = plain_text(child_text(entry, "description", "summary", "content", "encoded"))
    source = plain_text(str(config.get("name", "Source web")))[:100]
    identity = hashlib.sha256(link.encode("utf-8")).hexdigest()[:20]
    base_domains = [value for value in config.get("domains", []) if value in taxonomy["domains"]]
    base_cities = [value for value in config.get("cities", []) if value in taxonomy["cities"]]
    if not base_domains:
        base_domains = ["Autre"]
    if not base_cities:
        base_cities = ["À vérifier"]
    terms = config.get("terms", [])
    deadline = extract_deadline(f"{title} {description}", str(config.get("deadlinePattern", "")))
    return {
        "id": f"rss-{identity}", "type": item_type, "feedType": item_type, "title": title[:220], "company": source,
        "source": source, "link": link,
        "place": plain_text(str(config.get("place", "Lieu à vérifier")))[:100],
        "mode": plain_text(str(config.get("mode", "À vérifier")))[:60],
        "track": plain_text(str(config.get("track", item_type)))[:100],
        "level": plain_text(str(config.get("level", "À vérifier sur la source")))[:100],
        "domains": base_domains, "cities": base_cities,
        "requiredLevel": "À vérifier",
        "terms": [plain_text(str(term))[:60] for term in terms if str(term).strip()][:24],
        "description": description, "summaryPoints": [], "publishedAt": published_at(entry),
        "deadline": deadline,
    }


def read_json(path: Path, fallback):
    if not path.exists():
        return fallback
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def content_hash(item: dict) -> str:
    source = json.dumps({key: item.get(key, "") for key in ("feedType", "title", "company", "description")},
                        ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(source.encode("utf-8")).hexdigest()


def reconcile_with_existing(record: dict, old: dict | None) -> dict:
    if old:
        for key in ("publishedAt", "description"):
            if not record.get(key) and old.get(key):
                record[key] = old[key]
        for key in ("pushPending", "pushSentTopics"):
            if key in old:
                record[key] = old[key]
        if old.get("extractionHash") == content_hash(record) and old.get("extractionVersion") == EXTRACTION_VERSION:
            for key in ("type", "domains", "cities", "requiredLevel", "level", "place", "mode",
                        "summaryPoints", "extractionHash", "extractionVersion"):
                if key in old:
                    record[key] = old[key]
        else:
            record["pushPending"] = True
            record["pushSentTopics"] = []
    else:
        record["pushPending"] = True
        record["pushSentTopics"] = []
    record["extractionHash"] = content_hash(record)
    return record


def topic_slug(value: str) -> str:
    plain = unicodedata.normalize("NFD", str(value))
    plain = "".join(char for char in plain if unicodedata.category(char) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", plain).strip("-") or "autre"


def opportunity_topics(item: dict) -> list[str]:
    domains = [domain for domain in item.get("domains", []) if domain != "Autre"]
    cities = [city for city in item.get("cities", []) if city in PUSH_CITIES]
    return list(dict.fromkeys(
        f"domain_{topic_slug(domain)}__city_{topic_slug(city)}"
        for domain in domains for city in cities
    ))


def send_pending_notifications(records: list[dict]) -> int:
    service_account = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    if not service_account:
        print("Secret Firebase absent : les notifications push ne sont pas envoyées.")
        return 0
    try:
        import firebase_admin
        from firebase_admin import credentials, messaging
        try:
            app = firebase_admin.get_app()
        except ValueError:
            app = firebase_admin.initialize_app(credentials.Certificate(json.loads(service_account)))
    except (ImportError, ValueError, json.JSONDecodeError) as exc:
        print(f"Firebase Admin n’a pas pu démarrer ({type(exc).__name__}).", file=sys.stderr)
        return 0

    sent = 0
    for item in records:
        if not item.get("pushPending") or item.get("extractionVersion") != EXTRACTION_VERSION:
            continue
        pending_topics = [topic for topic in opportunity_topics(item) if topic not in item.get("pushSentTopics", [])]
        if not pending_topics:
            continue
        for topic in pending_topics:
            try:
                messaging.send(messaging.Message(
                    notification=messaging.Notification(
                        title=f"Nouvelle piste · {item.get('type', 'Opportunité')}",
                        body=str(item.get("title", "Nouvelle opportunité"))[:140],
                    ),
                    data={"opportunityId": str(item["id"]), "url": str(item.get("link", ""))},
                    topic=topic,
                ), app=app)
                item.setdefault("pushSentTopics", []).append(topic)
                sent += 1
            except Exception as exc:  # Keep the feed usable even if FCM has a transient error.
                print(f"Push non envoyé ({topic}, {type(exc).__name__}).", file=sys.stderr)
        if set(item.get("pushSentTopics", [])) >= set(opportunity_topics(item)):
            item["pushPending"] = False
    return sent


def collect() -> int:
    config = read_json(FEEDS_PATH, {"feeds": []})
    feeds = config.get("feeds", [])
    greenhouse_config = read_json(GREENHOUSE_BOARDS_PATH, {"boards": []})
    greenhouse_boards = greenhouse_config.get("boards", [])
    taxonomy = read_json(TAXONOMY_PATH, {})
    if not feeds and not greenhouse_boards:
        print("Aucun flux configuré. Consulte SOURCES.md et ajoute uniquement un flux RSS/Atom confirmé.")
        return 0

    existing = read_json(OUTPUT_PATH, {"items": []})
    records = {item["id"]: item for item in existing.get("items", []) if item.get("id") and item.get("link")}
    greenhouse_by_url = {
        str(board.get("officialCareersUrl", "")).strip(): board
        for board in greenhouse_boards if board.get("officialCareersUrl")
    }
    for record_id, record in list(records.items()):
        if not record_id.startswith("greenhouse-"):
            continue
        board = greenhouse_by_url.get(str(record.get("officialCareersUrl", "")).strip())
        if board and not location_is_allowed(str(record.get("place", "")), board, taxonomy):
            records.pop(record_id, None)
    # L'état interne (hash d'extraction, alertes déjà envoyées) n'est pas dans le fichier public :
    # il vit dans collector-state.json pour qu'une annonce ne soit ni ré-extraite ni ré-notifiée.
    saved_state = read_json(STATE_PATH, {"items": {}}).get("items", {})
    for record_id, record in records.items():
        for key, value in saved_state.get(record_id, {}).items():
            if key in INTERNAL_FIELDS:
                record[key] = value
    cutoff = datetime.now(timezone.utc) - timedelta(days=MAX_AGE_DAYS)
    errors = 0
    new_count = 0
    for index, feed in enumerate(feeds):
        try:
            root = ET.fromstring(fetch_feed(str(feed.get("url", "")).strip()))
            for entry in iter_entries(root):
                record = make_record(entry, feed, taxonomy)
                if not record:
                    continue
                if record["deadline"] and datetime.fromisoformat(record["deadline"]).date() < datetime.now(timezone.utc).date():
                    records.pop(record["id"], None)
                    continue
                if record["publishedAt"] and datetime.fromisoformat(record["publishedAt"].replace("Z", "+00:00")) < cutoff:
                    continue
                old = records.get(record["id"])
                if not old:
                    new_count += 1
                records[record["id"]] = reconcile_with_existing(record, old)
            print(f"Flux traité : {feed.get('name', 'Source sans nom')}")
        except (HTTPError, URLError, ET.ParseError, TimeoutError, OSError, ValueError, KeyError) as exc:
            errors += 1
            print(f"Flux ignoré ({feed.get('name', 'sans nom')}): {exc}", file=sys.stderr)
        if index + 1 < len(feeds):
            time.sleep(2)

    greenhouse_records, greenhouse_errors = collect_greenhouse(greenhouse_boards, taxonomy)
    for record in greenhouse_records:
        old = records.get(record["id"])
        if not old:
            new_count += 1
        records[record["id"]] = reconcile_with_existing(record, old)
    for message in greenhouse_errors:
        errors += 1
        print(f"Greenhouse ignoré: {message}", file=sys.stderr)

    retained = []
    for record in records.values():
        timestamp = record.get("publishedAt", "")
        if timestamp:
            try:
                if datetime.fromisoformat(timestamp.replace("Z", "+00:00")) < cutoff:
                    continue
            except ValueError:
                pass
        retained.append(record)
    retained.sort(key=lambda item: item.get("publishedAt", ""), reverse=True)

    api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    extraction_candidates = [
        item for item in retained
        if item.get("extractionVersion") != EXTRACTION_VERSION or item.get("extractionHash") != content_hash(item)
    ][:MAX_EXTRACTIONS_PER_RUN]
    if api_key:
        for index, item in enumerate(extraction_candidates):
            try:
                extracted = extract_opportunity(item, taxonomy)
                item.update(extracted)
                item["extractionHash"] = content_hash(item)
                item["extractionVersion"] = EXTRACTION_VERSION
                print(f"Fiche partagée extraite : {item['id']}")
            except RuntimeError as exc:
                print(f"Extraction non calculée pour {item.get('id', 'offre')}: {exc}", file=sys.stderr)
            if index + 1 < len(extraction_candidates):
                time.sleep(1)
    else:
        print("ANTHROPIC_API_KEY absent : les annonces sont conservées sans résumé IA.")

    sent = send_pending_notifications(retained)
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    internal_fields = set(INTERNAL_FIELDS)
    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "items": [
            {key: value for key, value in item.items() if key not in internal_fields}
            for item in retained[:500]
        ],
    }
    with OUTPUT_PATH.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    state_payload = {"items": {
        item["id"]: {key: item[key] for key in INTERNAL_FIELDS if key in item}
        for item in retained[:500]
    }}
    with STATE_PATH.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(state_payload, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    print(f"Veille terminée : {new_count} nouvelle(s), {len(retained)} conservée(s), {sent} alerte(s) push envoyée(s), {errors} flux en erreur.")
    configured_sources = len(feeds) + len(greenhouse_boards)
    return 1 if configured_sources and errors == configured_sources else 0


if __name__ == "__main__":
    raise SystemExit(collect())
