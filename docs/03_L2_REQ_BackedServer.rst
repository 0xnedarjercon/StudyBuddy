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
   :satisfied_by: REQ-L3-BS-LOG-001

   The BS shall log all http requests and thier responses (disabled in production)

Video Library Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-LIB-001: Send Video Lib
   :id: REQ-BS-LIB-001
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-MODELS-001, REQ-L3-BS-CATALOG-001, REQ-L3-BS-CATALOG-002, REQ-L3-BS-CATALOG-003, REQ-L3-BS-CATALOG-004

   The BS shall read the `stored video lib` from `./backend/{version}_recommendations.json`

.. req:: REQ-BS-LIB-002: Send Video Lib
   :id: REQ-BS-LIB-002
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-SYNC-001, REQ-L3-BS-SYNC-002, REQ-L3-BS-SYNC-003

   When the BS receives `video lib request` then
   If the version is a major version update then `needed updates` are `all_recommendations.json` else
   BS shall calculate the `needed updates` based on `current video version` and
   BS shall send the `needed updates` if any are needed, else empty json

.. req:: REQ-BS-LIB-003: Update Video Lib
   :id: REQ-BS-LIB-003
   :priority: Must
   :status: implemented
   :satisfied_by: REQ-L3-BS-UPDATE-001, REQ-L3-BS-UPDATE-002

   When the BS receives `video lib update request` then
   BS shall update `all_recommendations.json`
   BS shall update the specified version or create a new one if it does not exist

AI responses storage Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-STR-001: Store AI Responses
   :id: REQ-BS-STR-001
   :priority: M
   :status: open
   :satisfied_by: REQ-L3-BS-STORAGE-001, REQ-L3-BS-STORAGE-002

   When the BS receives an AI response submission then
   BS shall store the submitted question, video timestamp, and AI response according to the project privacy policy.
