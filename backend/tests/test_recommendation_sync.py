import asyncio
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from fastapi import HTTPException

from backend import server
from backend.server import (
    RecommendationCatalog,
    get_recommendations,
    load_current_recommendation_catalog,
    recommendation_catalog_delta,
    RecommendationUpdatePayload,
    update_recommendations,
    validate_recommendation_catalog,
)

class RecommendationSyncTests(unittest.TestCase):
    def test_loads_and_validates_the_versioned_catalog(self):
        """TEST-BS-LIB-001
        verifies:REQ-L3-BS-CATALOG-REFERENTIAL-VALIDATION-001
        verifies:REQ-L3-BS-CATALOG-LOADING-001

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If catalog loading or validation fails.
        """
        version, tree = load_current_recommendation_catalog()
        catalog = validate_recommendation_catalog(tree)

        self.assertEqual(version, "0.0.0")
        self.assertEqual(len(catalog.videos), 9)

    def test_matching_version_returns_empty_delta(self):
        """TEST-BS-LIB-002
        verifies:REQ-L3-BS-SYNC-EMPTY-CATALOG-001

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If the unchanged-catalog delta is not empty.
        """
        version, _ = load_current_recommendation_catalog()

        response = get_recommendations(version)

        self.assertFalse(response.full)
        self.assertEqual(response.version, version)
        self.assertEqual(response.updates.upsert_playlists, [])
        self.assertEqual(response.updates.upsert_videos, [])

    def test_major_version_mismatch_returns_full_catalog(self):
        """TEST-L3-BS-SYNC-FULL-CATALOG-001
        verifies:REQ-L3-BS-SYNC-FULL-CATALOG-001

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If a major mismatch does not return the full catalog.
        """
        response = get_recommendations("1.0.0")

        self.assertTrue(response.full)
        self.assertIsNotNone(response.catalog)
        self.assertEqual(len(response.catalog.videos), 9)

    def test_minor_version_request_returns_a_delta(self):
        """TEST-BS-LIB-002
        verifies:REQ-L3-BS-SYNC-MINOR-DELTA-001

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If the minor-version delta is incorrect.
        """
        old_catalog = {
            "recommendations": [
                {
                    "id": "lectures",
                    "title": "Lectures",
                    "children": [
                        {
                            "id": "old-video",
                            "title": "Old video",
                            "url": "https://youtube.com/watch?v=old-video",
                            "category": "Lecture",
                        }
                    ],
                }
            ]
        }
        new_catalog = {
            "recommendations": [
                {
                    "id": "lectures",
                    "title": "Lectures",
                    "children": [
                        {
                            "id": "new-video",
                            "title": "New video",
                            "url": "https://youtube.com/watch?v=new-video",
                            "category": "Lecture",
                        }
                    ],
                }
            ]
        }
        with tempfile.TemporaryDirectory() as temporary_directory:
            backend_directory = Path(temporary_directory)
            versioned_path = backend_directory / "1_0_0_recommendations.json"
            all_catalog_path = backend_directory / "all_recommendations.json"
            versioned_path.write_text(
                json.dumps({"version": "1.0.0", **old_catalog}),
                encoding="utf-8",
            )
            all_catalog_path.write_text(
                json.dumps({"version": "1.1.0", **new_catalog}),
                encoding="utf-8",
            )
            with (
                patch.object(server, "BACKEND_DIR", backend_directory),
                patch.object(
                    server,
                    "RECOMMENDATIONS_DIR",
                    backend_directory / "recommendations",
                ),
                patch.object(server, "ALL_RECOMMENDATIONS_PATH", all_catalog_path),
            ):
                response = get_recommendations("1.0.0")

        self.assertFalse(response.full)
        self.assertEqual(
            {item.id for item in response.updates.upsert_videos},
            {"new-video"},
        )
        self.assertEqual(response.updates.delete_videos, ["old-video"])

    def test_minor_delta_includes_added_changed_and_removed_items(self):
        """TEST-BS-LIB-002
        verifies:REQ-L3-BS-SYNC-MINOR-DELTA-001

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If added, changed, or removed items are incorrect.
        """
        previous = RecommendationCatalog.model_validate(
            {
                "playlists": [
                    {"id": "lectures", "title": "Old title", "parent_id": None},
                ],
                "videos": [
                    {
                        "id": "old-video",
                        "title": "Old video",
                        "url": "https://youtube.com/watch?v=old-video",
                        "category": "Lecture",
                        "playlist_ids": [],
                    },
                    {
                        "id": "removed-video",
                        "title": "Removed video",
                        "url": "https://youtube.com/watch?v=removed-video",
                        "category": "Lecture",
                        "playlist_ids": [],
                    },
                ],
            }
        )
        current = RecommendationCatalog.model_validate(
            {
                "playlists": [
                    {"id": "lectures", "title": "New title", "parent_id": None},
                    {"id": "seminars", "title": "Seminars", "parent_id": None},
                ],
                "videos": [
                    {
                        "id": "old-video",
                        "title": "Updated video",
                        "url": "https://youtube.com/watch?v=old-video",
                        "category": "Lecture",
                        "playlist_ids": [],
                    },
                    {
                        "id": "new-video",
                        "title": "New video",
                        "url": "https://youtube.com/watch?v=new-video",
                        "category": "Lecture",
                        "playlist_ids": [],
                    },
                ],
            }
        )

        delta = recommendation_catalog_delta(previous, current)

        self.assertEqual(
            {item.id for item in delta.upsert_playlists},
            {"lectures", "seminars"},
        )
        self.assertEqual(
            {item.id for item in delta.upsert_videos},
            {"old-video", "new-video"},
        )
        self.assertEqual(delta.delete_videos, ["removed-video"])

    def test_update_requires_token_and_writes_catalog_files(self):
        """TEST-BS-LIB-003
        verifies:REQ-L3-BS-UPDATE-ATOMIC-WRITE-001

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If token enforcement or catalog writes fail.
        """
        payload = RecommendationUpdatePayload(
            version="1.0.0",
            catalog={
                "recommendations": [
                    {
                        "id": "lectures",
                        "title": "Lectures",
                        "children": [
                            {
                                "id": "new-video",
                                "title": "New video",
                                "url": "https://youtube.com/watch?v=new-video",
                                "category": "Lecture",
                            }
                        ],
                    }
                ]
            },
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            backend_directory = Path(temporary_directory)
            all_catalog_path = backend_directory / "all_recommendations.json"
            version_directory = backend_directory / "recommendations"
            with (
                patch.object(server, "BACKEND_DIR", backend_directory),
                patch.object(server, "RECOMMENDATIONS_DIR", version_directory),
                patch.object(server, "ALL_RECOMMENDATIONS_PATH", all_catalog_path),
                patch.dict(os.environ, {"RECOMMENDATIONS_ADMIN_TOKEN": "secret"}),
            ):
                with self.assertRaises(HTTPException) as error:
                    update_recommendations(payload, "wrong")
                self.assertEqual(error.exception.status_code, 401)

                result = update_recommendations(payload, "secret")
                self.assertEqual(result["version"], "1.0.0")
                versioned_path = backend_directory / "1_0_0_recommendations.json"
                self.assertTrue(all_catalog_path.exists())
                self.assertTrue(versioned_path.exists())
                self.assertEqual(json.loads(all_catalog_path.read_text())["version"], "1.0.0")
                self.assertEqual(
                    update_recommendations(payload, "secret")["status"],
                    "unchanged",
                )
                changed_payload = RecommendationUpdatePayload(
                    version="1.0.0",
                    catalog={
                        "recommendations": [
                            {
                                "id": "lectures",
                                "title": "Changed title",
                                "children": [
                                    {
                                        "id": "new-video",
                                        "title": "New video",
                                        "url": "https://youtube.com/watch?v=new-video",
                                        "category": "Lecture",
                                    }
                                ],
                            }
                        ]
                    },
                )
                with self.assertRaises(HTTPException) as error:
                    update_recommendations(changed_payload, "secret")
                self.assertEqual(error.exception.status_code, 409)

class RequestResponseLoggingTests(unittest.TestCase):
    def test_http_access_log_records_metadata_without_query_or_body(self):
        """TEST-BS-DEB-009

        verifies:REQ-L3-BS-HTTP-LOGGING-001
        verifies:REQ-L3-BS-HTTP-LOGGING-002

        Args:
            self: The test case instance.

        Returns:
            None.

        Raises:
            AssertionError: If access-log metadata or privacy filtering fails.
        """
        async def app(scope, receive, send):
            """TEST-BS-DEB-001
            verifies:REQ-L3-BS-HTTP-LOGGING-001

            Args:
                scope: ASGI connection scope.
                receive: ASGI receive callable.
                send: ASGI send callable.

            Returns:
                None.

            Raises:
                Exception: If sending or receiving fails.
            """
            await receive()
            await send({"type": "http.response.start", "status": 201, "headers": []})
            await send({"type": "http.response.body", "body": b"private response"})

        scope = {
            "type": "http",
            "method": "POST",
            "path": "/test",
            "query_string": b"token=private",
        }
        request = {
            "type": "http.request",
            "body": b"private request",
            "more_body": False,
        }
        sent = []

        async def receive():
            """TEST-BS-DEB-001
            verifies:REQ-L3-BS-HTTP-LOGGING-001

            Args:
                None.

            Returns:
                dict: The queued ASGI request message.

            Raises:
                None.
            """
            return request

        async def send(message):
            """TEST-BS-DEB-001
            verifies:REQ-L3-BS-HTTP-LOGGING-001

            Args:
                message: The ASGI response message.

            Returns:
                None.

            Raises:
                None.
            """
            sent.append(message)

        logger = Mock()
        middleware = server.RequestResponseLoggingMiddleware(app)
        with patch.object(server, "HTTP_LOGGER", logger):
            asyncio.run(middleware(scope, receive, send))

        self.assertEqual(sent[0]["status"], 201)
        logger.info.assert_called_once()
        log_template, *log_values = logger.info.call_args.args
        rendered_log = log_template % tuple(log_values)
        self.assertIn("/test", rendered_log)
        self.assertIn("201", rendered_log)
        self.assertIn("POST", rendered_log)
        self.assertIn("request_bytes=15", rendered_log)
        self.assertIn("response_bytes=16", rendered_log)
        self.assertIn("duration_ms=", rendered_log)
        self.assertNotIn("private", rendered_log)

if __name__ == "__main__":
    unittest.main()
