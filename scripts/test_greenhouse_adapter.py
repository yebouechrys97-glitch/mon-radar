import unittest

from greenhouse_adapter import infer_cities, location_is_allowed, make_record, validate_board


TAXONOMY = {
    "domains": ["Informatique", "Autre"],
    "cities": ["Abidjan", "À vérifier"],
}


class GreenhouseAdapterTests(unittest.TestCase):
    def test_rejects_unverified_or_untrusted_board_config(self):
        with self.assertRaises(ValueError):
            validate_board({"boardToken": "../greenhouse", "officialCareersUrl": "https://example.com/careers"})
        with self.assertRaises(ValueError):
            validate_board({"boardToken": "greenhouse", "officialCareersUrl": "http://example.com/careers"})

    def test_accepts_verified_https_board_and_builds_record(self):
        board = {
            "name": "Employeur officiel",
            "boardToken": "official-employer",
            "officialCareersUrl": "https://example.com/careers",
            "domains": ["Informatique"],
            "cities": ["Abidjan"],
            "terms": ["emploi", "numérique"],
        }
        self.assertEqual(validate_board(board), "official-employer")
        record = make_record({
            "id": 123,
            "title": "Ingénieur logiciel",
            "absolute_url": "https://job-boards.greenhouse.io/official-employer/jobs/123",
            "first_published": "2026-12-01T10:00:00Z",
            "location": {"name": "Abidjan"},
            "departments": [{"name": "Technologie"}],
            "content": "<p>Développement logiciel.</p>",
        }, board, TAXONOMY)
        self.assertIsNotNone(record)
        self.assertEqual(record["type"], "Emploi")
        self.assertEqual(record["cities"], ["Abidjan"])
        self.assertEqual(record["domains"], ["Informatique"])
        self.assertFalse(record["officialCareersUrl"].startswith("http://"))

    def test_does_not_create_record_from_missing_identifier_or_link(self):
        board = {
            "name": "Employeur officiel",
            "boardToken": "official-employer",
            "officialCareersUrl": "https://example.com/careers",
        }
        self.assertIsNone(make_record({"title": "Sans identifiant", "absolute_url": "https://example.com/job"}, board, TAXONOMY))
        self.assertIsNone(make_record({
            "id": 123,
            "title": "Lien externe",
            "absolute_url": "https://example.com/official-employer/jobs/123",
        }, board, TAXONOMY))

    def test_infers_cote_divoire_from_greenhouse_location_only(self):
        taxonomy = {"cities": ["Abidjan", "À vérifier", "Partout en Côte d’Ivoire"]}
        self.assertEqual(infer_cities("Ghana; Ivory Coast; Kenya; Nigeria", [], taxonomy), ["Partout en Côte d’Ivoire"])
        self.assertEqual(infer_cities("Abidjan, Côte d'Ivoire", [], taxonomy), ["Abidjan"])
        self.assertEqual(infer_cities("Yamoussoukro, Côte d’Ivoire", [], taxonomy), ["Partout en Côte d’Ivoire"])
        self.assertEqual(infer_cities("Nigeria", [], taxonomy), ["À vérifier"])

    def test_unknown_locations_need_explicit_board_opt_in(self):
        board = {"cities": ["Abidjan"]}
        self.assertFalse(location_is_allowed("Lagos, Nigeria", board, TAXONOMY))
        board["includeUnknownLocations"] = True
        self.assertTrue(location_is_allowed("Lagos, Nigeria", board, TAXONOMY))


if __name__ == "__main__":
    unittest.main()
