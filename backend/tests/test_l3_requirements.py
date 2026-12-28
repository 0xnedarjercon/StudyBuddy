import asyncio
import contextlib
import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi import HTTPException
from pydantic import ValidationError
from starlette.requests import Request

from backend import server
from backend.server import (
    Recommendation,
    RecommendationCatalog,
    RecommendationPlaylist,
    RecommendationSyncResponse,
    RecommendationUpdatePayload,
    RecommendationUpdates,
    atomic_write_json,
    find_recommendation_version_file,
    flatten_recommendation_tree,
    parse_recommendation_version,
    update_recommendations,
    validate_recommendation_catalog,
    version_from_recommendation_path,
)


def valid_tree():
    return {
        "recommendations": [
            {
                "id": "course",
                "title": "Course",
                "children": [
                    {
                        "id": "video-1",
                        "title": "Lesson",
                        "url": "https://www.youtube.com/watch?v=video-1",
                        "category": "Science",
                    }
                ],
            }
        ]
    }


def valid_update(version="1.0.0", tree=None):
    return RecommendationUpdatePayload(
        version=version,
        catalog=tree or {"recommendations": []},
    )


class DiagnosticsRequirementTests(unittest.TestCase):
    def test_log_endpoint_appends_structured_diagnostic_event(self):
        """TEST-BS-DIAGNOSTICS-RECEIVE-001
        verifies:REQ-L3-BS-DIAGNOSTICS-RECEIVE-001
        """
        payload = {
            "source": "sidepanel",
            "message": "connection failed",
            "data": {"tabId": 12},
        }
        body = json.dumps(payload).encode("utf-8")

        async def receive():
            return {"type": "http.request", "body": body, "more_body": False}

        request = Request(
            {"type": "http", "method": "POST", "path": "/log", "headers": []},
            receive,
        )
        with tempfile.TemporaryDirectory() as directory:
            log_path = Path(directory) / "diagnostics" / "events.log"
            with (
                patch.object(server, "LOG_FILE", log_path),
                contextlib.redirect_stdout(io.StringIO()),
            ):
                response = asyncio.run(server.receive_log(request))

            log_content = log_path.read_text(encoding="utf-8")

        self.assertEqual(response, {"ok": True})
        self.assertIn("[sidepanel] connection failed", log_content)
        self.assertIn('{"tabId": 12}', log_content)


class CatalogModelRequirementTests(unittest.TestCase):
    def test_catalog_models_validate_catalog_and_sync_shapes(self):
        """TEST-L3-BS-CATALOG-MODELS-001
        verifies:REQ-L3-BS-CATALOG-MODELS-001
        """
        video = Recommendation(
            id="v1",
            title="Video",
            url="https://www.youtube.com/watch?v=v1",
            category="Course",
        )
        playlist = RecommendationPlaylist(id="p1", title="Playlist")
        catalog = RecommendationCatalog(playlists=[playlist], videos=[video])
        response = RecommendationSyncResponse(
            version="1.0.0",
            full=True,
            catalog=catalog,
            updates=RecommendationUpdates(),
        )

        self.assertEqual(response.catalog.videos[0].id, "v1")
        with self.assertRaises(ValidationError):
            Recommendation.model_validate({"id": "missing-fields"})


class CatalogParsingRequirementTests(unittest.TestCase):
    def test_tree_normalization_flattens_nodes_and_rejects_bad_children(self):
        """TEST-L3-BS-CATALOG-TREE-NORMALIZATION-001
        verifies:REQ-L3-BS-CATALOG-TREE-NORMALIZATION-001
        """
        normalized = flatten_recommendation_tree(valid_tree())
        self.assertEqual(normalized["playlists"][0]["id"], "course")
        self.assertEqual(normalized["videos"][0]["playlist_ids"], ["course"])
        with self.assertRaisesRegex(ValueError, "must be a list"):
            flatten_recommendation_tree(
                {
                    "recommendations": [
                        {"id": "bad", "title": "Bad", "children": {}}
                    ]
                }
            )

    def test_version_parser_accepts_supported_forms_and_resolves_snapshot_names(self):
        """TEST-L3-BS-CATALOG-VERSION-PARSING-001
        verifies:REQ-L3-BS-CATALOG-VERSION-PARSING-001
        """
        self.assertEqual(parse_recommendation_version("2.4"), (2, 4, 0))
        self.assertEqual(parse_recommendation_version("2.4.6"), (2, 4, 6))
        self.assertEqual(
            version_from_recommendation_path(Path("02_04_006_recommendations.json")),
            "2.4.6",
        )
        with self.assertRaises(ValueError):
            parse_recommendation_version("2.4.invalid")

    def test_version_lookup_requires_an_exact_snapshot(self):
        """verifies:REQ-L3-BS-CATALOG-VERSION-PARSING-001"""
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            snapshot = base / "2_4_0_recommendations.json"
            snapshot.write_text("{}", encoding="utf-8")
            with (
                patch.object(server, "BACKEND_DIR", base),
                patch.object(server, "RECOMMENDATIONS_DIR", base / "recommendations"),
            ):
                self.assertEqual(
                    find_recommendation_version_file("2.4.0"), snapshot
                )
                self.assertIsNone(find_recommendation_version_file("2.5.0"))

    def test_catalog_validation_rejects_invalid_references_and_urls(self):
        """TEST-L3-BS-CATALOG-REFERENTIAL-VALIDATION-001
        verifies:REQ-L3-BS-CATALOG-REFERENTIAL-VALIDATION-001
        """
        invalid_trees = [
            {
                "playlists": [
                    {"id": "child", "title": "Child", "parent_id": "missing"}
                ],
                "videos": [],
            },
            {
                "playlists": [
                    {"id": "a", "title": "A", "parent_id": "b"},
                    {"id": "b", "title": "B", "parent_id": "a"},
                ],
                "videos": [],
            },
            {
                "playlists": [],
                "videos": [
                    {
                        "id": "video",
                        "title": "Video",
                        "url": "https://www.youtube.com/watch?v=video",
                        "category": "Other",
                        "playlist_ids": ["missing"],
                    }
                ],
            },
            {
                "playlists": [],
                "videos": [
                    {
                        "id": "video",
                        "title": "Video",
                        "url": "https://example.org/video",
                        "category": "Other",
                    }
                ],
            },
        ]
        for tree in invalid_trees:
            with self.subTest(tree=tree), self.assertRaises(
                (ValueError, HTTPException, ValidationError)
            ):
                validate_recommendation_catalog(tree)


class SynchronizationRequirementTests(unittest.TestCase):
    def _with_catalog_paths(self, directory):
        backend_directory = Path(directory)
        current_path = backend_directory / "all_recommendations.json"
        current_path.write_text(
            json.dumps({"version": "1.2.0", **valid_tree()}),
            encoding="utf-8",
        )
        return (
            patch.object(server, "BACKEND_DIR", backend_directory),
            patch.object(
                server,
                "RECOMMENDATIONS_DIR",
                backend_directory / "recommendations",
            ),
            patch.object(server, "ALL_RECOMMENDATIONS_PATH", current_path),
        )

    def test_missing_requested_snapshot_returns_full_catalog(self):
        """TEST-L3-BS-SYNC-SNAPSHOT-FALLBACK-001
        verifies:REQ-L3-BS-SYNC-SNAPSHOT-FALLBACK-001
        """
        with tempfile.TemporaryDirectory() as directory:
            patches = self._with_catalog_paths(directory)
            with patches[0], patches[1], patches[2]:
                response = server.get_recommendations("1.0.0")

        self.assertTrue(response.full)
        self.assertEqual(response.catalog.videos[0].id, "video-1")

    def test_missing_version_returns_full_catalog(self):
        """TEST-backend-missing_version_returns_full_catalog
        verifies:REQ-L3-BS-SYNC-FULL-CATALOG-001
        """
        with tempfile.TemporaryDirectory() as directory:
            patches = self._with_catalog_paths(directory)
            with patches[0], patches[1], patches[2]:
                response = server.get_recommendations()

        self.assertTrue(response.full)
        self.assertEqual(response.catalog.videos[0].id, "video-1")

    def test_invalid_snapshot_returns_full_catalog(self):
        """TEST-backend-invalid_snapshot_returns_full_catalog
        verifies:REQ-L3-BS-SYNC-SNAPSHOT-FALLBACK-001
        """
        with tempfile.TemporaryDirectory() as directory:
            patches = self._with_catalog_paths(directory)
            snapshot = Path(directory) / "1_0_0_recommendations.json"
            snapshot.write_text("{invalid", encoding="utf-8")
            with patches[0], patches[1], patches[2]:
                response = server.get_recommendations("1.0.0")

        self.assertTrue(response.full)
        self.assertEqual(response.catalog.videos[0].id, "video-1")


class UpdateRequirementTests(unittest.TestCase):
    def test_update_endpoint_rejects_when_updates_are_disabled(self):
        """TEST-L3-BS-UPDATE-ADMIN-AUTHENTICATION-001
        verifies:REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-001
        """
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(HTTPException) as error:
                update_recommendations(valid_update(), None)
        self.assertEqual(error.exception.status_code, 503)

    def test_update_endpoint_rejects_an_invalid_admin_token(self):
        """TEST-L3-BS-UPDATE-ADMIN-AUTHENTICATION-002
        verifies:REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-002
        """
        with patch.dict(os.environ, {"RECOMMENDATIONS_ADMIN_TOKEN": "expected"}):
            with self.assertRaises(HTTPException) as error:
                update_recommendations(valid_update(), "wrong")
        self.assertEqual(error.exception.status_code, 401)

    def test_update_endpoint_uses_constant_time_token_comparison(self):
        """TEST-L3-BS-UPDATE-ADMIN-AUTHENTICATION-003
        verifies:REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-003
        """
        with tempfile.TemporaryDirectory() as directory:
            backend_directory = Path(directory)
            all_path = backend_directory / "all_recommendations.json"
            with (
                patch.object(server, "BACKEND_DIR", backend_directory),
                patch.object(server, "ALL_RECOMMENDATIONS_PATH", all_path),
                patch.object(
                    server, "RECOMMENDATIONS_DIR", backend_directory / "recommendations"
                ),
                patch.dict(os.environ, {"RECOMMENDATIONS_ADMIN_TOKEN": "expected"}),
                patch.object(server.hmac, "compare_digest", return_value=False) as compare,
            ):
                with self.assertRaises(HTTPException) as error:
                    update_recommendations(valid_update(), "supplied")

        self.assertEqual(error.exception.status_code, 401)
        compare.assert_called_once_with("supplied", "expected")

    def test_update_endpoint_rejects_a_version_downgrade(self):
        """TEST-L3-BS-UPDATE-VALIDATION-001
        verifies:REQ-L3-BS-UPDATE-VALIDATION-001
        """
        with tempfile.TemporaryDirectory() as directory:
            backend_directory = Path(directory)
            all_path = backend_directory / "all_recommendations.json"
            all_path.write_text(
                json.dumps({"version": "2.0.0", **valid_tree()}),
                encoding="utf-8",
            )
            with (
                patch.object(server, "BACKEND_DIR", backend_directory),
                patch.object(server, "ALL_RECOMMENDATIONS_PATH", all_path),
                patch.object(
                    server, "RECOMMENDATIONS_DIR", backend_directory / "recommendations"
                ),
                patch.dict(os.environ, {"RECOMMENDATIONS_ADMIN_TOKEN": "secret"}),
            ):
                with self.assertRaises(HTTPException) as error:
                    update_recommendations(
                        valid_update("1.9.0"), "secret"
                    )

        self.assertEqual(error.exception.status_code, 409)

    def test_update_endpoint_preserves_content_for_an_existing_version(self):
        """TEST-L3-BS-UPDATE-VALIDATION-002
        verifies:REQ-L3-BS-UPDATE-VALIDATION-002
        """
        with tempfile.TemporaryDirectory() as directory:
            backend_directory = Path(directory)
            all_path = backend_directory / "all_recommendations.json"
            all_path.write_text(
                json.dumps({"version": "1.0.0", **valid_tree()}),
                encoding="utf-8",
            )
            changed = valid_tree()
            changed["recommendations"][0]["title"] = "Changed"
            with (
                patch.object(server, "BACKEND_DIR", backend_directory),
                patch.object(server, "ALL_RECOMMENDATIONS_PATH", all_path),
                patch.object(
                    server, "RECOMMENDATIONS_DIR", backend_directory / "recommendations"
                ),
                patch.dict(os.environ, {"RECOMMENDATIONS_ADMIN_TOKEN": "secret"}),
            ):
                with self.assertRaises(HTTPException) as error:
                    update_recommendations(
                        valid_update("1.0.0", changed), "secret"
                    )

        self.assertEqual(error.exception.status_code, 409)

    def test_atomic_json_write_replaces_the_target_with_complete_json(self):
        """TEST-L3-BS-UPDATE-ATOMIC-WRITE-001
        verifies:REQ-L3-BS-UPDATE-ATOMIC-WRITE-001
        """
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "catalog.json"
            atomic_write_json(target, {"version": "1.0.0", "items": [1, 2]})
            self.assertEqual(
                json.loads(target.read_text(encoding="utf-8")),
                {"version": "1.0.0", "items": [1, 2]},
            )
            self.assertEqual(list(Path(directory).iterdir()), [target])
