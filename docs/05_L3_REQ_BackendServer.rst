Backend Server L3 Module Requirements
=====================================

Purpose
-------

This document decomposes the backend-server L2 requirements into code-module
contracts. It identifies implemented behavior and records the storage and
privacy work that remains open.

Configuration and Data Models
-----------------------------

.. req:: REQ-L3-BS-MODELS-001: Recommendation Schemas
   :id: REQ-L3-BS-MODELS-001
   :priority: Must
   :status: implemented

   The backend recommendation module shall provide Pydantic models for
   playlists, videos, flattened catalogs, catalog updates, synchronization
   responses, and update requests.

Catalog Parsing and Validation
------------------------------

.. req:: REQ-L3-BS-CATALOG-001: Tree Normalization
   :id: REQ-L3-BS-CATALOG-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-flatten_recommendation_tree

   The catalog module shall convert hierarchical recommendation JSON into
   playlist and video collections and shall reject malformed nodes or child
   collections.

.. req:: REQ-L3-BS-CATALOG-002: Version Parsing
   :id: REQ-L3-BS-CATALOG-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-parse_recommendation_version, IMPL-backend-version_from_recommendation_path, IMPL-backend-find_recommendation_version_file
   :verified_by: TEST-backend-matching_version_returns_empty_delta, TEST-backend-major_version_mismatch_returns_full_catalog

   The catalog module shall accept MAJOR.MINOR or MAJOR.MINOR.PATCH versions,
   derive versions from versioned filenames, and locate exact stored snapshots.

.. req:: REQ-L3-BS-CATALOG-003: Catalog Loading
   :id: REQ-L3-BS-CATALOG-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-read_recommendation_file, IMPL-backend-load_current_recommendation_catalog
   :verified_by: TEST-backend-loads_and_validates_the_versioned_catalog

   The loader shall read the current all-recommendations file or fall back to
   the latest valid versioned snapshot and shall return actionable HTTP errors
   for unreadable or malformed JSON.

.. req:: REQ-L3-BS-CATALOG-004: Referential Validation
   :id: REQ-L3-BS-CATALOG-004
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-validate_recommendation_catalog
   :verified_by: TEST-backend-loads_and_validates_the_versioned_catalog

   The validator shall reject unknown or cyclic playlist parents, unknown
   playlist memberships, and non-YouTube URLs.

Synchronization API
-------------------

.. req:: REQ-L3-BS-SYNC-001: Full and Empty Responses
   :id: REQ-L3-BS-SYNC-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-as_sync_response, IMPL-backend-get_recommendations
   :verified_by: TEST-backend-matching_version_returns_empty_delta, TEST-backend-major_version_mismatch_returns_full_catalog

   The synchronization endpoint shall return the full catalog for a missing or
   major-version mismatch, and shall return an empty update set when versions
   match.

.. req:: REQ-L3-BS-SYNC-002: Minor Delta
   :id: REQ-L3-BS-SYNC-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-recommendation_catalog_delta, IMPL-backend-get_recommendations
   :verified_by: TEST-backend-minor_version_request_returns_a_delta, TEST-backend-minor_delta_includes_added_changed_and_removed_items

   For compatible minor or patch versions, the synchronization endpoint shall
   compare the requested snapshot with the current catalog and return only
   added or changed playlists/videos and removed item IDs.

.. req:: REQ-L3-BS-SYNC-003: Snapshot Fallback
   :id: REQ-L3-BS-SYNC-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-get_recommendations

   The synchronization endpoint shall return the full catalog when the exact
   requested snapshot is unavailable or cannot be validated.

Catalog Update API
------------------

.. req:: REQ-L3-BS-UPDATE-001: Administrator Authentication
   :id: REQ-L3-BS-UPDATE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-update_recommendations
   :verified_by: TEST-backend-update_requires_token_and_writes_catalog_files

   Catalog updates shall require a configured server token and a matching
   constant-time X-Admin-Token header, returning 503 or 401 for disabled or
   unauthorized updates.

.. req:: REQ-L3-BS-UPDATE-002: Atomic Versioned Writes
   :id: REQ-L3-BS-UPDATE-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-atomic_write_json, IMPL-backend-update_recommendations
   :verified_by: TEST-backend-update_requires_token_and_writes_catalog_files

   Accepted updates shall validate the catalog, prevent downgrades or changed
   content under an existing version, and atomically write the current and
   versioned JSON files.

HTTP Diagnostics
----------------

.. req:: REQ-L3-BS-LOG-001: Privacy-Safe HTTP Logging
   :id: REQ-L3-BS-LOG-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-backend-configure_http_logger, IMPL-backend-receive_log
   :verified_by: TEST-backend-http_access_log_records_metadata_without_query_or_body

   The backend shall log request method, path, status, byte counts, and
   duration without recording query strings or request/response bodies.
   Logging shall be disabled in production.

AI Response Storage
-------------------

.. req:: REQ-L3-BS-STORAGE-001: Submission Validation
   :id: REQ-L3-BS-STORAGE-001
   :priority: M
   :status: open

   The backend shall expose a consent-compatible submission contract and shall
   validate question text, video identity or timestamp, response text, and
   privacy-policy version before acceptance.

.. req:: REQ-L3-BS-STORAGE-002: Privacy-Preserving Persistence
   :id: REQ-L3-BS-STORAGE-002
   :priority: M
   :status: open

   The backend shall persist accepted submissions only as allowed by the
   project privacy policy, avoid secrets and unnecessary personal data,
   define retention and deletion behavior, and provide a testable storage
   boundary.

Gap Summary
-----------

The backend has two open L3 gaps associated with REQ-BS-STR-001:

* Submission endpoint and Pydantic contract (REQ-BS-STR-001).
* Privacy-preserving storage, retention, deletion, and privacy-policy controls (REQ-BS-STR-001).

The remaining identified gaps are not missing backend implementation; they
require test coverage across the L1/L2 contracts and a correction of
production logging configuration.
