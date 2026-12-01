#!/usr/bin/env python3
"""Prepare public data and static assets before Vite or Capacitor builds."""

from __future__ import annotations

import json
import os
import shutil
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def main() -> None:
    PUBLIC.mkdir(exist_ok=True)
    for name in ("icon.svg", "manifest.webmanifest", "sw.js", "taxonomy.json"):
        shutil.copy2(ROOT / name, PUBLIC / name)

    data_dir = PUBLIC / "data"
    data_dir.mkdir(exist_ok=True)
    data_source = ROOT / "data" / "opportunities.json"
    if data_source.exists():
        shutil.copy2(data_source, data_dir / "opportunities.json")
    else:
        (data_dir / "opportunities.json").write_text('{"updatedAt":null,"items":[]}\n', encoding="utf-8")

    version = json.loads((ROOT / "app-version.json").read_text(encoding="utf-8"))
    repository = os.environ.get("GITHUB_REPOSITORY", "").strip()
    download_url = f"https://github.com/{repository}/releases/latest/download/MonRadar.apk" if repository else ""
    pages_base = os.environ.get("GITHUB_PAGES_URL", "").strip().rstrip("/")
    if pages_base:
        parsed_pages_base = urlsplit(pages_base)
        if parsed_pages_base.scheme != "https" or not parsed_pages_base.netloc:
            raise SystemExit("GITHUB_PAGES_URL doit être une adresse HTTPS publique.")
    elif "/" in repository:
        owner, repo = repository.split("/", 1)
        pages_path = "" if repo.casefold() == f"{owner}.github.io".casefold() else f"/{repo}"
        pages_base = f"https://{owner}.github.io{pages_path}"
    else:
        pages_base = ""
    version_payload = {
        "version": version["version"],
        "minimumSupportedVersion": version.get("minimumSupportedVersion", version["version"]),
        "downloadUrl": download_url,
        "dataUrl": f"{pages_base}/data/opportunities.json" if pages_base else "",
        "versionUrl": f"{pages_base}/version.json" if pages_base else "",
    }
    (PUBLIC / "version.json").write_text(json.dumps(version_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
