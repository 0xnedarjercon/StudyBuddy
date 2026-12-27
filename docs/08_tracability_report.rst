Traceability & Coverage Report
==============================

Requirement Status Breakdown
----------------------------

.. needpie:: Overall Requirement Status
   :labels: Implemented, Open / Draft, Other
   :colors: #10B981, #F59E0B, #9CA3AF

   type == 'req' and status == 'implemented'
   type == 'req' and status != 'implemented'
   type == 'req' and status is None

Satisfaction & Verification Coverage
------------------------------------

.. needpie:: Implementation & Verification Coverage
   :labels: Fully Covered (IMPL + TEST), Implemented Only (No TEST), Unimplemented
   :colors: #10B981, #F59E0B, #EF4444

   type == 'req' and len(satisfied_by) > 0 and len(verified_by) > 0
   type == 'req' and len(satisfied_by) > 0 and len(verified_by) == 0
   type == 'req' and len(satisfied_by) == 0

Full L1 / L2 / L3 Traceability Matrix
--------------------------------------

The implemented trace chain is L1 -> L2 -> L3 -> implementation/test.
L2 requirements are satisfied by L3 module contracts; implementation links
remain on L3 requirements unless no corresponding L3 requirement exists.

Atomic L3 Traceability
----------------------

.. needtable:: L2 to L3 Traceability
   :filter: id.startswith('REQ-L2-CE-') or id.startswith('REQ-L2-BS-')
   :columns: id, title, satisfied_by
   :style: datatables
   :sort: id

.. needtable:: L3 to Implementation Traceability
   :filter: id.startswith('REQ-L3-')
   :columns: id, title, status, satisfied_by, verified_by
   :style: datatables
   :sort: id

.. needtable:: Requirements Traceability Matrix
   :filter: type == 'req'
   :columns: id, title, status, priority, satisfied_by, verified_by
   :style: datatables
   :sort: id

Gaps: Requirements Missing Implementation or Tests
--------------------------------------------------

.. needtable:: Unsatisfied or Unverified Requirements
   :filter: type == 'req' and (len(satisfied_by) == 0 or len(verified_by) == 0)
   :columns: id, title, status, satisfied_by, verified_by
   :style: table
