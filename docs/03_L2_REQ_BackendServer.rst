Backend Server L2 Module Requirements
=====================================

Purpose
-------

This document defines code-module requirements for the backend server. It
identifies implemented behavior and records requirements that remain open.

Configuration and Data Models
-----------------------------

.. req:: REQ-L2-BS-CATALOG-MODELS-001: Recommendation Schemas
   :id: REQ-L2-BS-CATALOG-MODELS-001
   :priority: Must
   :status: implemented
   :verified_by: TEST-backend-catalog_models_validate_catalog_and_sync_shapes
   :satisfied_by: IMPL-backend/server.py

   The backend recommendation module shall provide Pydantic models for
   playlists, videos, flattened catalogs, catalog updates, synchronization
   responses, and update requests.

Catalog Parsing and Validation
------------------------------

.. req:: REQ-L2-BS-CATALOG-TREE-NORMALIZATION-001: Tree Normalization
   :id: REQ-L2-BS-CATALOG-TREE-NORMALIZATION-001
   :priority: Must
   :status: implemented
   :verified_by: TEST-backend-tree_normalization_flattens_nodes_and_rejects_bad_children
   :satisfied_by: IMPL-backend/server.py/flatten_recommendation_tree

   The catalog module shall convert hierarchical recommendation JSON into
   playlist and video collections and shall reject malformed nodes or child
   collections.

.. req:: REQ-L2-BS-CATALOG-VERSION-PARSING-001: Version Parsing
   :id: REQ-L2-BS-CATALOG-VERSION-PARSING-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py/find_recommendation_version_file, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/version_from_recommendation_path
   :verified_by: TEST-backend-version_parser_accepts_supported_forms_and_resolves_snapshot_names, TEST-backend-version_lookup_requires_an_exact_snapshot

   The catalog module shall accept MAJOR.MINOR or MAJOR.MINOR.PATCH versions,
   derive versions from versioned filenames, and locate exact stored snapshots.

.. req:: REQ-L2-BS-CATALOG-LOADING-001: Catalog Loading
   :id: REQ-L2-BS-CATALOG-LOADING-001
   :priority: Must
   :status: open
   :verified_by: TEST-backend-loads_and_validates_the_versioned_catalog
   :satisfied_by: IMPL-backend/recommendations/00_00_recommendations.json, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/version_from_recommendation_path

   The loader shall read the current all-recommendations file or fall back to
   the latest valid versioned snapshot and shall return actionable HTTP errors
   for unreadable or malformed JSON.

.. req:: REQ-L2-BS-CATALOG-REFERENTIAL-VALIDATION-001: Referential Validation
   :id: REQ-L2-BS-CATALOG-REFERENTIAL-VALIDATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/validate_recommendation_catalog
   :verified_by: TEST-backend-catalog_validation_rejects_invalid_references_and_urls, TEST-backend-loads_and_validates_the_versioned_catalog

   The validator shall reject unknown or cyclic playlist parents, unknown
   playlist memberships, and non-YouTube URLs.

Synchronization API
-------------------

.. req:: REQ-L2-BS-SYNC-FULL-CATALOG-001: Full Catalog Response
   :id: REQ-L2-BS-SYNC-FULL-CATALOG-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/as_sync_response, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/get_recommendations, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/validate_recommendation_catalog, IMPL-backend/server.py/version_from_recommendation_path
   :verified_by: TEST-backend-missing_version_returns_full_catalog, TEST-backend-major_version_mismatch_returns_full_catalog

   The synchronization endpoint shall return the full catalog for a missing
   requested version or a major-version mismatch.

.. req:: REQ-L2-BS-SYNC-EMPTY-CATALOG-001: Empty Catalog Response
   :id: REQ-L2-BS-SYNC-EMPTY-CATALOG-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/as_sync_response, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/get_recommendations, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/validate_recommendation_catalog, IMPL-backend/server.py/version_from_recommendation_path
   :verified_by: TEST-backend-matching_version_returns_empty_delta

   The synchronization endpoint shall return an empty update set when the
   requested and current versions match.

.. req:: REQ-L2-BS-SYNC-MINOR-DELTA-001: Minor Delta
   :id: REQ-L2-BS-SYNC-MINOR-DELTA-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/as_sync_response, IMPL-backend/server.py/find_recommendation_version_file, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/get_recommendations, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/recommendation_catalog_delta, IMPL-backend/server.py/validate_recommendation_catalog, IMPL-backend/server.py/version_from_recommendation_path
   :verified_by: TEST-backend-minor_version_request_returns_a_delta, TEST-backend-minor_delta_includes_added_changed_and_removed_items

   For compatible minor or patch versions, the synchronization endpoint shall
   compare the requested snapshot with the current catalog and return only
   added or changed playlists/videos and removed item IDs.

.. req:: REQ-L2-BS-SYNC-SNAPSHOT-FALLBACK-001: Snapshot Fallback
   :id: REQ-L2-BS-SYNC-SNAPSHOT-FALLBACK-001
   :priority: Must
   :status: implemented
   :verified_by: TEST-backend-missing_requested_snapshot_returns_full_catalog, TEST-backend-invalid_snapshot_returns_full_catalog
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/as_sync_response, IMPL-backend/server.py/find_recommendation_version_file, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/get_recommendations, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/validate_recommendation_catalog, IMPL-backend/server.py/version_from_recommendation_path

   The synchronization endpoint shall return the full catalog when the exact
   requested snapshot is unavailable or cannot be validated.

Catalog Update API
------------------

.. req:: REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-001: Administrator Authentication
   :id: REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/update_recommendations
   :verified_by: TEST-backend-update_endpoint_rejects_when_updates_are_disabled

   When catalog updates are disabled, the update endpoint shall reject the
   request.

.. req:: REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-002: Reject Unauthorized Update
   :id: REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/update_recommendations
   :verified_by: TEST-backend-update_endpoint_rejects_an_invalid_admin_token

   When the X-Admin-Token header does not match the configured server token,
   the update endpoint shall reject the request with unauthorized status.

.. req:: REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-003: Constant-time Token Match
   :id: REQ-L2-BS-UPDATE-ADMIN-AUTHENTICATION-003
   :priority: Must
   :status: implemented
   :verified_by: TEST-backend-update_endpoint_uses_constant_time_token_comparison
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/update_recommendations

   The update endpoint shall compare the configured and supplied tokens using a
   constant-time comparison.

.. req:: REQ-L2-BS-UPDATE-VALIDATION-001: Update Validation
   :id: REQ-L2-BS-UPDATE-VALIDATION-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/update_recommendations, IMPL-backend/server.py/validate_recommendation_catalog
   :verified_by: TEST-backend-update_endpoint_rejects_a_version_downgrade

   When an update version is lower than the current catalog version, the update
   endpoint shall reject it.

.. req:: REQ-L2-BS-UPDATE-VALIDATION-002: Existing Version Immutability
   :id: REQ-L2-BS-UPDATE-VALIDATION-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/update_recommendations, IMPL-backend/server.py/validate_recommendation_catalog
   :verified_by: TEST-backend-update_endpoint_preserves_content_for_an_existing_version

   When an update reuses an existing version, the update endpoint shall reject
   catalog content that differs from the stored snapshot.

.. req:: REQ-L2-BS-UPDATE-ATOMIC-WRITE-001: Atomic Versioned Write
   :id: REQ-L2-BS-UPDATE-ATOMIC-WRITE-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/atomic_write_json, IMPL-backend/server.py/flatten_recommendation_tree, IMPL-backend/server.py/load_current_recommendation_catalog, IMPL-backend/server.py/parse_recommendation_version, IMPL-backend/server.py/read_recommendation_file, IMPL-backend/server.py/update_recommendations, IMPL-backend/server.py/validate_recommendation_catalog
   :verified_by: TEST-backend-atomic_json_write_replaces_the_target_with_complete_json, TEST-backend-update_requires_token_and_writes_catalog_files

   The update module shall atomically write the current catalog and the
   versioned snapshot.

HTTP Diagnostics
----------------

.. req:: REQ-L2-BS-DIAGNOSTICS-RECEIVE-001: Diagnostic Event Receipt
   :id: REQ-L2-BS-DIAGNOSTICS-RECEIVE-001
   :priority: Must
   :status: implemented
   :verified_by: TEST-backend-log_endpoint_appends_structured_diagnostic_event
   :satisfied_by: IMPL-backend/server.py/receive_log

   When a diagnostic event is submitted to the backend, the backend shall
   append its source, message, and data to the diagnostics log.

.. req:: REQ-L2-BS-HTTP-LOGGING-001: Privacy-Safe HTTP Logging
   :id: REQ-L2-BS-HTTP-LOGGING-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/configure_http_logger
   :verified_by: TEST-backend-http_access_log_records_metadata_without_query_or_body

   When backend HTTP logging is enabled, the backend shall log request method,
   path, status, byte counts, and duration.

.. req:: REQ-L2-BS-HTTP-LOGGING-002: Redact HTTP Logging
   :id: REQ-L2-BS-HTTP-LOGGING-002
   :priority: M
   :status: implemented
   :verified_by: TEST-backend-http_access_log_records_metadata_without_query_or_body
   :satisfied_by: IMPL-backend/server.py, IMPL-backend/server.py/configure_http_logger

   The backend shall omit query strings and request and response bodies from
   HTTP diagnostics.

.. req:: REQ-L2-BS-HTTP-LOGGING-003: Disable Production Logging
   :id: REQ-L2-BS-HTTP-LOGGING-003
   :priority: M
   :status: open

   When the backend runs in production, it shall disable HTTP diagnostic logging.

AI Response Storage
-------------------

.. req:: REQ-L2-BS-STORAGE-ENDPOINT-001: Response Submission Endpoint
   :id: REQ-L2-BS-STORAGE-ENDPOINT-001
   :priority: M
   :status: open

   The backend shall expose an authenticated or consent-gated HTTP endpoint that
   accepts question, timestamp, AI response, consent, and privacy-policy fields.

.. req:: REQ-L2-BS-STORAGE-FIELD-VALIDATION-001: Submission Field Validation
   :id: REQ-L2-BS-STORAGE-FIELD-VALIDATION-001
   :priority: M
   :status: open

   The backend shall validate non-empty question text before accepting a
   submission.

.. req:: REQ-L2-BS-STORAGE-FIELD-VALIDATION-002: Video Field Validation
   :id: REQ-L2-BS-STORAGE-FIELD-VALIDATION-002
   :priority: M
   :status: open

   The backend shall validate the submitted video identity or timestamp before
   accepting a submission.

.. req:: REQ-L2-BS-STORAGE-FIELD-VALIDATION-003: Response Field Validation
   :id: REQ-L2-BS-STORAGE-FIELD-VALIDATION-003
   :priority: M
   :status: open

   The backend shall validate non-empty response text before accepting a
   submission.

.. req:: REQ-L2-BS-STORAGE-FIELD-VALIDATION-004: Privacy Policy Validation
   :id: REQ-L2-BS-STORAGE-FIELD-VALIDATION-004
   :priority: M
   :status: open

   The backend shall validate the submitted privacy-policy version before
   accepting a submission.

.. req:: REQ-L2-BS-STORAGE-CONSENT-CHECK-001: Submission Consent Check
   :id: REQ-L2-BS-STORAGE-CONSENT-CHECK-001
   :priority: M
   :status: open

   The backend shall reject submissions that do not carry an accepted
   consent state or supported privacy-policy version.

.. req:: REQ-L2-BS-STORAGE-PRIVACY-PERSISTENCE-001: Privacy-Preserving Persistence
   :id: REQ-L2-BS-STORAGE-PRIVACY-PERSISTENCE-001
   :priority: M
   :status: open

   When a submission is accepted, the backend shall persist only fields allowed
   by the project privacy policy.

.. req:: REQ-L2-BS-STORAGE-RETENTION-001: Submission Retention
   :id: REQ-L2-BS-STORAGE-RETENTION-001
   :priority: M
   :status: open

   When an accepted submission exceeds the configured retention period, the
   backend shall remove it.

.. req:: REQ-L2-BS-STORAGE-DELETION-001: Submission Deletion
   :id: REQ-L2-BS-STORAGE-DELETION-001
   :priority: M
   :status: open

   When a deletion request identifies an accepted submission, the backend shall
   remove that submission and confirm the deletion.

Gap Summary
-----------

The backend has open gaps in catalog fallback, production logging, and response
submission:

* A corrupt or unreadable current catalog does not fall back to the latest
  valid versioned snapshot (REQ-L2-BS-CATALOG-LOADING-001).
* HTTP diagnostic logging is not disabled in production
  (REQ-L2-BS-HTTP-LOGGING-003).
* Submission endpoint, field and consent validation, privacy-safe persistence,
  retention, and deletion (REQ-L2-BS-STORAGE-ENDPOINT-001,
  REQ-L2-BS-STORAGE-FIELD-VALIDATION-001 through
  REQ-L2-BS-STORAGE-FIELD-VALIDATION-004,
  REQ-L2-BS-STORAGE-CONSENT-CHECK-001,
  REQ-L2-BS-STORAGE-PRIVACY-PERSISTENCE-001,
  REQ-L2-BS-STORAGE-RETENTION-001, and
  REQ-L2-BS-STORAGE-DELETION-001).

The open backend requirements need verification coverage across their L1 and
L2 requirements.
