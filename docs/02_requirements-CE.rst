CE Requirements
===============

Purpose and Scope
-----------------

Describe the problem this document covers and what is out of scope.

Requirements
------------

Video Source Requirements
+++++++++++++++++++++++++

REQ-CE-Vis-001: Connect Button
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall contain a `Connect Video To Current Tab` Button
When `Connect Video To Current Tab` is pressed the CS shall set the current tab as `context source` and
The CS shall enable `closed captions`

REQ-CE-Vis-002: Connect Status
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall contain an `indicator` of the current `context source` 
The `indicator` shall be red when not connected
The `indicator` shall be yellow when connected but no `context text` has been yet received
The `indicator` shall be green when `context source` and `context text` are set

REQ-CE-Vis-003: Collect Context
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

While the `context source` is set the CE shall monitor and store the `closed captions` 

REQ-CE-Vis-003: Free Context
^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

Every 5 minutes the CS shall purge all of the stored `closed captions` which are older than 5 minutes

Video Library Requirements
++++++++++++++++++++++++++

REQ-CE-Lib-001: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall display a list of `suggested videos`

REQ-CE-Lib-002: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall initialise `suggested videos` from hard coded source and `local stored source`


REQ-CE-Lib-003: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the CE is initialised then
the CE shall send `suggested videos request` to BS
`suggested videos request` shall contain the `current suggested version`

REQ-CE-Lib-004: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the CE received `suggested videos response` from BS then
the CE shall update the `suggested videos`, `local stored source` and `current suggested version`

REQ-CE-Lib-005: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The `suggested videos` shall be navigatable heararchically within a catagorised structure

REQ-CE-Lib-006: 
^^^^^^^^^^^^^^^

:Priority: Medium
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The `suggested videos` shall contain a button to set `watch later` and add the video to that catagory

REQ-CE-Lib-007: 
^^^^^^^^^^^^^^^

:Priority: Medium
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The `suggested videos` shall contain a button to unset `watch later` and add the video to that catagory


AI Source Requirements
++++++++++++++++++++++

REQ-CE-Ais-001: Mode Selection
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall contain a dropdown menu to select the `ai type`
The `ai type` shall contain the options `local`, `browser` and `API Key`


REQ-CE-Ais-002: Connect Button
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When `ai type` == `browser`, the CE shall contain a "Connect Ai To Current Tab" Button
When pressed the CS shall set the current tab as `ai source`

REQ-CE-Ais-003: Model Name
^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

when `ai type` == `local`, the CE shall contain a "Model Name" `input field`

REQ-CE-Ais-003: Model Name
^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

when `ai type` == `API Key`, the CE shall contain a "API Key" `input field`
the `input field` shall be hideable with a `show key` checkbox
the `input field` shall not be accessible from outside the CE

REQ-CE-Ais-004: Connect Status
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall contain an `indicator` of the current `ai source` 
The `indicator` shall be red when not connected
The `indicator` shall be yellow when connected but no `conversation` has been started yet
The `indicator` shall be green when there is an `ai source` and `conversation` has been started


Chat Requirements
+++++++++++++++++
REQ-CE-Cht-001: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall contain a text box to input a `question prompt`

REQ-CE-Cht-002: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CE shall contain an `ask ai button` 
When the `ask ai button` is pressed the CE shall pause the video

REQ-CE-Cht-003: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the `ask ai button` is pressed and the `question prompt` is empty the CE shall place the typing cursor in the `question prompt`

REQ-CE-Cht-004: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

CS shall generate the `ai request` as follows:
- "I am watching YT Video: {Video Title} at Chapter:{Chapter} with context:{the last `settings.lookbackTime` of context} My Question: {`question prompt`}"
- for subsequent `ai request`, only the changing information shall be filled i.e dont send Video Title unless a new video is opened

REQ-CE-Cht-005: 
^^^^^^^^^^^^^^^

:Priority: Medim
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

CS shall generate the `ai request` as follows only for Google Gemini:
- "I am watching YT Video: {Video URL} at {Video Timestamp} My Question: {`question prompt`}"
- for subsequent `ai request`, only the changing information shall be filled i.e dont send Video Title unless a new video is opened

:Note: This is because Gemini can uniquely access video transcripts, includes `API Key` and `web browser` modes

REQ-CE-Cht-006: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When `ai type` == `browser` and `ask ai button` is pressed and the `question prompt` is not empty the CS shall:
- Navigate to the `ai source` tab 
- Paste the `ai request`

:Note: We cannot automatically submit as this may violate the providers ToS and must leave this step to the user

REQ-CE-Cht-007: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CS shall contain a `back to Youtube` button
when `back to Youtube` is pressed, the CS shall clear `question prompt` and switch back to `context source` tab

REQ-CE-Cht-008: 
^^^^^^^^^^^^^^^

:Priority: Must
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When `ai type` == `local` or `ai type` == `API Key` and `ask ai button` is pressed and the `question prompt` is not empty the CS shall:
- Send the `ai request` to the selected provider and
- Receive and display the `ai response` 

REQ-CE-Cht-008: 
^^^^^^^^^^^^^^^

:Priority: Medium
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

When the CS receives an `ai response` then the CS shall: 
- Send the `question prompt`, `video timestamp` and `ai response` to the BS

:Note: response in sent to BS to use for future features (showing other's questions+responses) MUST ensure this is in the Privacy policy/Permissions



Settings Requirements
+++++++++++++++++++++
REQ-CE-Set-001: 
^^^^^^^^^^^^^^^

:Priority: Medium
:Status: Proposed
:Satisfies:
:Satisfied by:
:Verification: Review

The CS shall have a `settings button`
When the `settings button` is pressed the CS shall show the `settings menu`
The `settings menu` shall be able to configure:
`settings.lookbackTime`
`settings.customButtons`
`settings.showContext`
