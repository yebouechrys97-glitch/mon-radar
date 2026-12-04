"""Tests de non-régression du collecteur (hors ligne, sans réseau ni clé).

Lancer depuis la racine du dépôt :
    python -m unittest discover -s scripts -p "test_*.py" -v

Ces tests décrivent le comportement attendu : ils ne doivent JAMAIS être
affaiblis ou supprimés pour « faire passer » une modification.
"""

import json
import os
import sys
import tempfile
import types
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))

import collect_rss as collector  # noqa: E402
import greenhouse_adapter  # noqa: E402

REAL_FETCH_JOBS = greenhouse_adapter.fetch_jobs  # avant les remplacements de setUp

NOW = datetime.now(timezone.utc)
PUBLISHED = (NOW - timedelta(days=3)).strftime("%Y-%m-%dT%H:%M:%SZ")
RSS_DATE = (NOW - timedelta(days=2)).strftime("%a, %d %b %Y %H:%M:%S +0000")

RSS_FEED = (
    '<?xml version="1.0"?><rss version="2.0"><channel><title>Test</title>'
    "<item><title>Stage actuariat Abidjan</title><link>https://exemple.org/a</link>"
    f"<description>Stage en actuariat à Abidjan.</description><pubDate>{RSS_DATE}</pubDate></item>"
    "</channel></rss>"
).encode("utf-8")


def greenhouse_job(job_id, title, place):
    return {
        "id": job_id,
        "title": title,
        "absolute_url": f"https://job-boards.greenhouse.io/exemple/jobs/{job_id}",
        "location": {"name": place},
        "first_published": PUBLISHED,
        "content": "&lt;p&gt;Description du poste.&lt;/p&gt;",
        "departments": [{"name": "Finance"}],
    }


GREENHOUSE_JOBS = [
    greenhouse_job(101, "Analyste financier", "Abidjan, Ivory Coast"),
    greenhouse_job(102, "Data engineer", "Lagos, Nigeria"),
    greenhouse_job(103, "Sales manager", "Nairobi, Kenya"),
]


class CollectorRegressionTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        (root / "data").mkdir()
        (root / "feeds.json").write_text(json.dumps({"feeds": [{
            "name": "Source test", "url": "https://exemple.org/rss", "type": "Stage",
            "domains": ["Autre"], "cities": ["À vérifier"], "place": "Lieu à vérifier",
            "mode": "À vérifier", "terms": [],
        }]}), encoding="utf-8")
        (root / "greenhouse-boards.json").write_text(json.dumps({"boards": [{
            "name": "Employeur test", "boardToken": "exemple",
            "officialCareersUrl": "https://exemple.org/careers",
            "domains": ["Autre"], "cities": [], "terms": [],
        }]}), encoding="utf-8")
        self.root = root
        self.calls = {"extract": 0, "push": 0}

        def fake_extract(item, taxonomy):
            self.calls["extract"] += 1
            in_abidjan = "Abidjan" in item.get("place", "") or "Abidjan" in item.get("title", "")
            return {
                "type": "Emploi", "domains": ["Finance"],
                "cities": ["Abidjan"] if in_abidjan else ["À vérifier"],
                "requiredLevel": "Licence 3", "mode": "Sur site",
                "summaryPoints": ["Point 1", "Point 2", "Point 3"],
            }

        firebase = types.ModuleType("firebase_admin")
        credentials = types.ModuleType("firebase_admin.credentials")
        messaging = types.ModuleType("firebase_admin.messaging")
        firebase.get_app = lambda: object()
        firebase.initialize_app = lambda *a, **k: object()
        credentials.Certificate = lambda value: value
        messaging.Notification = lambda **k: object()
        messaging.Message = lambda **k: object()
        messaging.send = lambda message, app=None: self.calls.__setitem__("push", self.calls["push"] + 1)
        firebase.credentials, firebase.messaging = credentials, messaging

        patches = [
            mock.patch.object(collector, "FEEDS_PATH", root / "feeds.json"),
            mock.patch.object(collector, "GREENHOUSE_BOARDS_PATH", root / "greenhouse-boards.json"),
            mock.patch.object(collector, "OUTPUT_PATH", root / "data" / "opportunities.json"),
            mock.patch.object(collector, "STATE_PATH", root / "data" / "collector-state.json"),
            mock.patch.object(collector, "fetch_feed", lambda url: RSS_FEED),
            mock.patch.object(collector.time, "sleep", lambda seconds: None),
            mock.patch.object(collector, "extract_opportunity", fake_extract),
            mock.patch.object(greenhouse_adapter, "fetch_jobs", lambda token: list(GREENHOUSE_JOBS)),
            mock.patch.dict(sys.modules, {
                "firebase_admin": firebase,
                "firebase_admin.credentials": credentials,
                "firebase_admin.messaging": messaging,
            }),
            mock.patch.dict(os.environ, {
                "ANTHROPIC_API_KEY": "faux", "FIREBASE_SERVICE_ACCOUNT_JSON": '{"x": 1}',
            }),
        ]
        for patch in patches:
            patch.start()
            self.addCleanup(patch.stop)
        self.addCleanup(self.tmp.cleanup)

    def run_once(self):
        before = dict(self.calls)
        collector.collect()
        return (self.calls["extract"] - before["extract"], self.calls["push"] - before["push"])

    def published(self):
        return json.loads((self.root / "data" / "opportunities.json").read_text(encoding="utf-8"))["items"]

    def test_unchanged_offers_are_never_reextracted_or_renotified(self):
        first_extractions, first_pushes = self.run_once()
        self.assertGreaterEqual(first_extractions, 2)  # le flux RSS + l'offre d'Abidjan
        self.assertGreaterEqual(first_pushes, 1)
        for pass_number in (2, 3):
            extractions, pushes = self.run_once()
            self.assertEqual(extractions, 0, f"passage {pass_number}: annonces ré-analysées par Claude")
            self.assertEqual(pushes, 0, f"passage {pass_number}: annonces ré-notifiées")

    def test_greenhouse_jobs_outside_cote_divoire_are_not_published(self):
        self.run_once()
        titles = {item["title"] for item in self.published()}
        self.assertIn("Analyste financier", titles)
        self.assertNotIn("Data engineer", titles)
        self.assertNotIn("Sales manager", titles)

    def test_greenhouse_request_asks_for_job_content(self):
        captured = []

        class FakeResponse:
            def __enter__(self):
                return self

            def __exit__(self, *exc):
                return False

            def read(self, size=-1):
                return b'{"jobs": []}'

        def fake_urlopen(request, timeout=20):
            captured.append(request.full_url)
            return FakeResponse()

        with mock.patch.object(greenhouse_adapter, "urlopen", fake_urlopen):
            REAL_FETCH_JOBS("exemple")
        self.assertTrue(captured and "content=true" in captured[0],
                        "la requête doit demander le contenu des offres (?content=true)")

    def test_greenhouse_description_is_plain_text(self):
        taxonomy = json.loads((Path(__file__).resolve().parents[1] / "taxonomy.json").read_text(encoding="utf-8"))
        board = {"name": "Employeur test", "boardToken": "exemple", "domains": ["Autre"], "cities": []}
        record = greenhouse_adapter.make_record(GREENHOUSE_JOBS[0], board, taxonomy)
        self.assertIn("Description du poste", record["description"])
        self.assertNotIn("<", record["description"])
        self.assertNotIn("&lt;", record["description"])

    def test_modified_offer_is_reextracted_exactly_once(self):
        self.run_once()
        self.run_once()
        changed = RSS_FEED.replace(b"Stage en actuariat", b"Stage prolong\xc3\xa9 en actuariat")
        with mock.patch.object(collector, "fetch_feed", lambda url: changed):
            extractions, _ = self.run_once()
            self.assertEqual(extractions, 1)
            extractions, _ = self.run_once()
            self.assertEqual(extractions, 0)

    def test_internal_state_stays_out_of_the_public_file(self):
        self.run_once()
        internal = {"feedType", "extractionHash", "extractionVersion", "pushPending", "pushSentTopics"}
        for item in self.published():
            self.assertFalse(internal & set(item), "champ interne présent dans le fichier public")
        state = json.loads((self.root / "data" / "collector-state.json").read_text(encoding="utf-8"))
        self.assertTrue(state["items"])


if __name__ == "__main__":
    unittest.main()
