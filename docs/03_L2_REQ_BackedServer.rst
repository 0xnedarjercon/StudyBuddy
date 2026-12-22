BS Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Debugging Requirements
~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-DEB-001: Log HTTP
   :id: REQ-BS-DEB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-HTTP-LOGGING-001

   The BS shall log all http requests and thier responses (disabled in production)

Video Library Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-LIB-001: Send Video Lib
   :id: REQ-BS-LIB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-CATALOG-MODELS-001, REQ-L3-BS-CATALOG-TREE-NORMALIZATION-001, REQ-L3-BS-CATALOG-VERSION-PARSING-001, REQ-L3-BS-CATALOG-LOADING-001, REQ-L3-BS-CATALOG-REFERENTIAL-VALIDATION-001

   The BS shall read the `stored video lib` from `./backend/{version}_recommendations.json`

.. req:: REQ-BS-LIB-002: Send Video Lib
   :id: REQ-BS-LIB-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-SYNC-FULL-CATALOG-001, REQ-L3-BS-SYNC-MINOR-DELTA-001, REQ-L3-BS-SYNC-SNAPSHOT-FALLBACK-001

   When the BS receives `video lib request` then
   If the version is a major version update then `needed updates` are `all_recommendations.json` else
   BS shall calculate the `needed updates` based on `current video version` and
   BS shall send the `needed updates` if any are needed, else empty json

.. req:: REQ-BS-LIB-003: Update Video Lib
   :id: REQ-BS-LIB-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-001, REQ-L3-BS-UPDATE-VALIDATION-001, REQ-L3-BS-UPDATE-ATOMIC-WRITE-001

   When the BS receives `video lib update request` then
   BS shall update `all_recommendations.json`
   BS shall update the specified version or create a new one if it does not exist

AI responses storage Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-STR-001: Store AI Responses
   :id: REQ-BS-STR-001
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-BS-STORAGE-FIELD-VALIDATION-001, REQ-L3-BS-STORAGE-PRIVACY-PERSISTENCE-001, REQ-L3-BS-STORAGE-CONSENT-CHECK-001, REQ-L3-BS-STORAGE-RETENTION-001, REQ-L3-BS-STORAGE-DELETION-001

   When the BS receives an AI response submission then
   BS shall store the submitted question, video timestamp, and AI response according to the project privacy policy.
