BS Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Debugging Requirements
~~~~~~~~~~~~~~~~~~~~~~

.. needtable::
   :columns: id, title, priority, status, satisfies, satisfied_by, verified_by

.. req:: REQ-BS-DEB-001: Log HTTP
   :id: REQ-BS-DEB-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-configure_http_logger, IMPL-backend-receive_log
   :verified_by: 

   The BS shall log all http requests and thier responses

Video Library Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-LIB-001: Send Video Lib
   :id: REQ-BS-LIB-001
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-flatten_recommendation_tree, IMPL-backend-parse_recommendation_version, IMPL-backend-version_from_recommendation_path, 
      IMPL-backend-find_recommendation_version_file, IMPL-backend-read_recommendation_file, IMPL-backend-validate_recommendation_catalog, IMPL-backend-load_current_recommendation_catalog,

   :verified_by: 

   The BS shall read the `stored video lib` from `./backend/{version}_recommendations.json`

.. req:: REQ-BS-LIB-002: Send Video Lib
   :id: REQ-BS-LIB-002
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-recommendation_catalog_delta, IMPL-backend-as_sync_response, IMPL-backend-get_recommendations, IMPL-backend-as_sync_response
   :verified_by: 

   When the BS receives `video lib request` then
   If the version is a major version update then `needed updates` are `all_recommendations.json` else
   BS shall calculate the `needed updates` based on `current video version` and
   BS shall send the `needed updates` if any are needed, else empty json

.. req:: REQ-BS-LIB-003: Update Video Lib
   :id: REQ-BS-LIB-003
   :priority: Must
   :status: implemented
   :satisfied_by: IMPL-backend-atomic_write_json, IMPL-backend-update_recommendations, IMPL-backend-atomic_write_json
   :verified_by: 

   When the BS receives `video lib update request` then
   BS shall update `all_recommendations.json`
   BS shall update the specified version or create a new one if it does not exist

AI responses storage Requirements
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. req:: REQ-BS-STR-001: Send Video Lib
   :id: REQ-BS-STR-001
   :priority: M
   :status: implemented
   :satisfied_by: IMPL-backend-recommendation_catalog_delta

   When the BS receives `video lib request` then
   BS shall calculate the `needed updates` based on `current video version` and
   BS shall send the `needed updates` if any are needed, else empty json