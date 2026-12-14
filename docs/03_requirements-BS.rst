.. _bs-requirements:

BS Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Debugging Requirements
++++++++++++++++++++++

.. needtable::
   :types: req
   :columns: id, title, priority, status, satisfies, satisfied_by

.. req:: REQ-BS-Deb-001: Log HTTP
   :id: REQ-BS-Deb-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-SB-Gen-001
   :satisfied_by: REQ-BS-Deb-001 | backend.server.RequestResponseLoggingMiddleware.__call__
   :verification: Middleware logs method, path, status, body byte counts, and duration for every HTTP response; body content and query strings are intentionally excluded for privacy.

   Satisfies: :need:`REQ-SB-Gen-001`
   Implementation files: :download:`server.py <../backend/server.py>`


   The BS shall log all http requests and thier responses 

Video Library Requirements
++++++++++++++++++++++++++

.. req:: REQ-BS-Lib-001: Send Video Lib
   :id: REQ-BS-Lib-001
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Lib-002, REQ-CE-Lib-003
   :satisfied_by: REQ-BS-Lib-001 | backend.server.load_current_recommendation_catalog
   :verification: Recommendation sync unit tests

   Satisfies: :need:`REQ-CE-Lib-002`, :need:`REQ-CE-Lib-003`
   Implementation files: :download:`server.py <../backend/server.py>`, :download:`00_00_recommendations.json <../backend/recommendations/00_00_recommendations.json>`


   The BS shall read the `stored video lib` from `./backend/{version}_recommendations.json`

.. req:: REQ-BS-Lib-002: Send Video Lib
   :id: REQ-BS-Lib-002
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Lib-003, REQ-CE-Lib-004
   :satisfied_by: REQ-BS-Lib-002 | backend.server.recommendation_catalog_delta
   :verification: Recommendation sync unit tests cover unchanged, major-version, and minor-delta responses.

   Satisfies: :need:`REQ-CE-Lib-003`, :need:`REQ-CE-Lib-004`
   Implementation files: :download:`server.py <../backend/server.py>`


   When the BS receives `video lib request` then
   If the version is a major version update then `needed updates` are `all_recommendations.json` else
   BS shall calculate the `needed updates` based on `current video version` and
   BS shall send the `needed updates` if any are needed, else empty json

.. req:: REQ-BS-Lib-003: Update Video Lib
   :id: REQ-BS-Lib-003
   :priority: Must
   :status: Implemented
   :satisfies: REQ-CE-Lib-004, REQ-SB-Sug-002
   :satisfied_by: REQ-BS-Lib-003 | backend.server.update_recommendations
   :verification: Update route validates the catalog, requires ``X-Admin-Token``, and writes the all-catalog and versioned files atomically.

   Satisfies: :need:`REQ-CE-Lib-004`, :need:`REQ-SB-Sug-002`
   Implementation files: :download:`server.py <../backend/server.py>`


   When the BS receives `video lib update request` then
   BS shall update `all_recommendations.json`
   BS shall update the specified version or create a new one if it does not exist 

AI responses storage Requirements
+++++++++++++++++++++++++++++++++

.. req:: REQ-BS-str-001: Send Video Lib
   :id: REQ-BS-str-001
   :priority: M
   :status: Implemented
   :satisfies: REQ-CE-Lib-003
   :satisfied_by: REQ-BS-str-001 | backend.server.recommendation_catalog_delta
   :verification: Uses the same versioned delta response as :need:`REQ-BS-Lib-002`.

   Satisfies: :need:`REQ-CE-Lib-003`
   Implementation files: :download:`server.py <../backend/server.py>`


   When the BS receives `video lib request` then
   BS shall calculate the `needed updates` based on `current video version` and
   BS shall send the `needed updates` if any are needed, else empty json

