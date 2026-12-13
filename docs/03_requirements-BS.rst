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

.. _req-bs-deb-001:

REQ-BS-Deb-001: Log HTTP
^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The BS shall log all http requests and thier responses 

Video Library Requirements
++++++++++++++++++++++++++

.. _req-bs-lib-001:

REQ-BS-Lib-001: Send Video Lib
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The BS shall read the `stored video lib` from `./backend/{version}_recommendations.json`

.. _req-bs-lib-002:

REQ-BS-Lib-002: Send Video Lib
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the BS receives `video lib request` then
If the version is a major version update then `needed updates` are `all_recommendations.json` else
BS shall calculate the `needed updates` based on `current video version` and
BS shall send the `needed updates` if any are needed, else empty json

.. _req-bs-lib-003:

REQ-BS-Lib-003: Update Video Lib
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the BS receives `video lib update request` then
BS shall update `all_recommendations.json`
BS shall update the specified version or create a new one if it does not exist 



AI responses storage Requirements
+++++++++++++++++++++++++++++++++

.. _req-bs-str-001:

REQ-BS-str-001: Send Video Lib
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Medium
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the BS receives `video lib request` then
BS shall calculate the `needed updates` based on `current video version` and
BS shall send the `needed updates` if any are needed, else empty json
