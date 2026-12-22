# System Architecture

The architecture is linked directly to requirements through Sphinx-Needs.
Each sequence starts from an L2 requirement and follows `satisfied_by` links
through L3 module requirements to implementation nodes.

## Component and Requirement Overview

```{needflow} StudyBuddy L1-L3 Requirement Flow
:filter: "type == 'req'"
:link_types: satisfied_by
:engine: graphviz
:show_link_names:
:show_legend:
```

## Side Panel Initialization

```{needsequence} Initialize Side Panel and Recommendation Catalog
:start: REQ-CE-LIB-002,REQ-CE-LIB-003,REQ-CE-LIB-004
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Load built-in and locally stored catalogs and settings.
2. Read the current recommendation version.
3. Request a full catalog or delta from the backend.
4. Apply updates and persist the merged catalog.
5. Probe the bound YouTube tab and refresh status.

## Bind a YouTube Video and Collect Captions

```{needsequence} Bind YouTube and Collect Context
:start: REQ-CE-VIS-001,REQ-CE-VIS-002,REQ-CE-VIS-003,REQ-CE-VIS-004,REQ-CE-VIS-005
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. The side panel binds the active YouTube tab.
2. The content script enables and monitors closed captions.
3. Captions are retained for the lookback period.
4. Entries older than five minutes are pruned.
5. Video changes clear the previous context.

## Ask an Initial or Follow-up Question

```{needsequence} Submit and Render a Question
:start: REQ-CE-CHT-001,REQ-CE-CHT-002,REQ-CE-CHT-003,REQ-CE-CHT-004,REQ-CE-CHT-008,REQ-CE-CHT-010,REQ-CE-CHT-011,REQ-CE-CHT-012,REQ-CE-CHT-014
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Validate the question and pause the bound YouTube tab.
2. Build a new or follow-up contextual prompt.
3. Add the user message to the chat thread.
4. Dispatch the prompt to the selected AI mode.
5. Stream or normalize the provider response and render it with KaTeX.

## Browser AI Prompt Injection

```{needsequence} Inject a Prompt into Browser AI
:start: REQ-CE-AIS-002,REQ-CE-AIS-007,REQ-CE-CHT-006
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Use an already bound AI tab, or open the configured AI URL.
2. Wait for the tab to load and request optional host permission.
3. Activate the tab and inject the prompt only.
4. Leave submission to the user.

## Direct API or Ollama Request

```{needsequence} Dispatch Direct AI Provider Request
:start: REQ-CE-AIS-001,REQ-CE-AIS-003,REQ-CE-AIS-004,REQ-CE-CHT-008,REQ-CE-CHT-010,REQ-CE-CHT-011
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Dispatch API-key or local mode from the service worker.
2. Format the provider-specific request.
3. Send OpenAI/xAI, Anthropic, Google, or Ollama chat traffic.
4. Normalize streaming or final response text.
5. Update the side-panel chat bubble.

## Voice and Settings Handling

```{needsequence} Voice Input and Settings Persistence
:start: REQ-CE-SET-001,REQ-CE-SET-002,REQ-CE-SET-003,REQ-CE-SET-004,REQ-CE-SET-006,REQ-CE-CHT-013
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Open or close the settings view.
2. Read and persist settings in `chrome.storage.local`.
3. Refresh mode, lookback, context visibility, preferences, and AI URL.
4. Start browser speech recognition and append its transcript.

## Return to the Bound YouTube Tab

```{needsequence} Return to YouTube
:start: REQ-CE-CHT-007
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Clear the question prompt.
2. Activate the bound YouTube tab.
3. Resume or retain playback through the content script.

## Recommendation Catalog Synchronization

```{needsequence} Synchronize Recommendation Catalog
:start: REQ-CE-LIB-001,REQ-CE-LIB-002,REQ-CE-LIB-003,REQ-CE-LIB-004,REQ-CE-LIB-005,REQ-CE-LIB-008,REQ-CE-LIB-009,REQ-CE-LIB-010
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Merge built-in and local catalog entries.
2. Send the current catalog version to the backend.
3. Receive full content, an empty response, or a delta.
4. Apply upserts/removals and persist the catalog.
5. Render hierarchy, search results, and video navigation.

## Recommendation Catalog Update

```{needsequence} Administrator Catalog Update
:start: REQ-BS-LIB-001,REQ-BS-LIB-003
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Authenticate the administrator update token.
2. Validate version and catalog structure.
3. Reject downgrade or missing-version content changes.
4. Atomically write current and versioned catalog files.

## Backend Recommendation Synchronization

```{needsequence} Backend Recommendation Response
:start: REQ-BS-LIB-002
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Load the current catalog and validate it.
2. Return full content for missing or major-version mismatch.
3. Return an empty update for matching versions.
4. Compare exact snapshots for minor or patch updates.
5. Return upserts and removals or fall back to full content.

## Privacy-Safe HTTP and Extension Diagnostics

```{needsequence} Record Privacy-Safe Diagnostics
:start: REQ-SB-DEB-001,REQ-CE-DEB-001,REQ-BS-DEB-001
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Capture extension diagnostic metadata only outside production.
2. Submit HTTP metadata to the backend.
3. Log method, path, status, byte counts, and duration.
4. Exclude query strings, bodies, API secrets, and response content.

## Planned AI Response Storage

```{needsequence} Consent-Compatible AI Response Submission
:start: REQ-SB-GEN-004,REQ-CE-CHT-009,REQ-BS-STR-001
:link_types: satisfied_by
:show_link_names:
:show_legend:
```

Runtime sequence:

1. Receive the AI response.
2. Check privacy consent and policy version.
3. Validate question, timestamp, and response fields.
4. Apply retention/minimization policy and persist or reject the submission.
