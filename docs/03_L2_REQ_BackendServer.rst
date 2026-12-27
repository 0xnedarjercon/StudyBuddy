BS Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Debugging Requirements
~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-BS-DEB-001: Log HTTP
   :id: REQ-L2-BS-DEB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-HTTP-LOGGING-001

   When the BS receives an HTTP request, the BS shall log the method, path,
   status, byte counts, and duration.

.. req:: REQ-L2-BS-DEB-002: Disable HTTP logging
   :id: REQ-L2-BS-DEB-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-HTTP-LOGGING-001

   When the BS runs in production, the BS shall disable HTTP diagnostic logging.

.. req:: REQ-L2-BS-DEB-003: Privacy-safe HTTP logging
   :id: REQ-L2-BS-DEB-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-HTTP-LOGGING-001

   When the BS logs an HTTP request or response, the BS shall omit query strings,
   request bodies, and response bodies.

Video Library Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-BS-LIB-001: Send Video Lib
   :id: REQ-L2-BS-LIB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-CATALOG-MODELS-001, REQ-L3-BS-CATALOG-TREE-NORMALIZATION-001, REQ-L3-BS-CATALOG-VERSION-PARSING-001, REQ-L3-BS-CATALOG-LOADING-001, REQ-L3-BS-CATALOG-REFERENTIAL-VALIDATION-001

   When the BS is asked for the stored catalog, the BS shall load the current
   catalog and return an error if the catalog is unreadable or malformed.

.. req:: REQ-L2-BS-LIB-001A: Catalog model
   :id: REQ-L2-BS-LIB-001A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-CATALOG-MODELS-001

   The BS shall represent catalogs as playlists and videos with stable IDs,
   parent relationships, URLs, and catalog versions.

.. req:: REQ-L2-BS-LIB-002: Send Video Lib
   :id: REQ-L2-BS-LIB-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-SYNC-FULL-CATALOG-001, REQ-L3-BS-SYNC-MINOR-DELTA-001, REQ-L3-BS-SYNC-SNAPSHOT-FALLBACK-001

   When the BS receives a catalog request for a missing or incompatible major
   version, the BS shall return the full current catalog.

.. req:: REQ-L2-BS-LIB-002A: Matching catalog version
   :id: REQ-L2-BS-LIB-002A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-SYNC-EMPTY-CATALOG-001

   When the BS receives a catalog request for the current version, the BS shall
   return an empty update set.

.. req:: REQ-L2-BS-LIB-002B: Minor catalog delta
   :id: REQ-L2-BS-LIB-002B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-SYNC-MINOR-DELTA-001

   When the BS receives a catalog request for a compatible minor or patch
   version, the BS shall return only changed and deleted catalog items.

.. req:: REQ-L2-BS-LIB-002C: Snapshot fallback
   :id: REQ-L2-BS-LIB-002C
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-SYNC-SNAPSHOT-FALLBACK-001

   When the exact requested catalog snapshot is unavailable or invalid, the BS
   shall return the full current catalog.

.. req:: REQ-L2-BS-LIB-003: Update Video Lib
   :id: REQ-L2-BS-LIB-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-001, REQ-L3-BS-UPDATE-VALIDATION-001, REQ-L3-BS-UPDATE-ATOMIC-WRITE-001

   When an authenticated BS catalog update is accepted, the BS shall atomically
   update the current catalog and the specified version snapshot.

.. req:: REQ-L2-BS-LIB-003A: Reject unauthorized catalog update
   :id: REQ-L2-BS-LIB-003A
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-001

   When a catalog update lacks an authorized administrator token, the BS shall
   reject the update.

.. req:: REQ-L2-BS-LIB-003B: Reject invalid catalog update
   :id: REQ-L2-BS-LIB-003B
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-UPDATE-VALIDATION-001

   When a catalog update is a downgrade or changes an existing catalog version,
   the BS shall reject the update.

AI responses storage Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-L2-BS-STR-001: Store AI Responses
   :id: REQ-L2-BS-STR-001
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-BS-STORAGE-FIELD-VALIDATION-001, REQ-L3-BS-STORAGE-PRIVACY-PERSISTENCE-001, REQ-L3-BS-STORAGE-CONSENT-CHECK-001, REQ-L3-BS-STORAGE-RETENTION-001, REQ-L3-BS-STORAGE-DELETION-001

   When a valid consented submission contains a question, video timestamp, and
   AI response, the BS shall store the allowed fields according to the privacy
   policy.

.. req:: REQ-L2-BS-STR-002: Reject invalid AI response submission
   :id: REQ-L2-BS-STR-002
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-BS-STORAGE-FIELD-VALIDATION-001

   When an AI response submission has missing or invalid fields, the BS shall
   reject the submission.

.. req:: REQ-L2-BS-STR-003: Reject unconsented AI response submission
   :id: REQ-L2-BS-STR-003
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-BS-STORAGE-CONSENT-CHECK-001

   When an AI response submission lacks accepted consent or a supported privacy
   policy version, the BS shall reject the submission.
