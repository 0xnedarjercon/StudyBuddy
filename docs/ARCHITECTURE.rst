StudyBuddy Architecture
=======================

.. mermaid::

    sequenceDiagram
        title Question and Context
        participant Panel as Side Panel
        participant YouTube as YouTube
        participant Worker as Service Worker
        participant AI as AI Provider
        Panel->>YouTube: Pause and get captions
        YouTube-->>Panel: Caption snapshot
        Panel->>Worker: Submit contextual prompt
        Worker->>AI: Dispatch request
        AI-->>Worker: Stream response
        Worker-->>Panel: Render response
        Note over Panel,YouTube: L3: REQ-L3-YT-CAPTION-CAPTURE-001 / REQ-L3-SP-CONTEXT-PROMPT-001<br/>REQ-L3-SP-PAUSE-SUBMISSION-001 / REQ-L3-SP-CHAT-RENDERING-001


.. mermaid::

    sequenceDiagram
        title Browser AI Prompt
        participant Panel as Side Panel
        participant Worker as Service Worker
        participant BrowserAI as Browser AI Tab
        participant YouTube
        participant User
        Panel->>Worker: Inject prompt
        Worker->>BrowserAI: Activate tab and paste
        BrowserAI-->>User: Prompt ready for review
        User->>BrowserAI: Submit manually
        Panel->>Worker: Return to video
        Panel->>Panel: Clear question prompt
        Worker->>YouTube: Activate bound tab
        Note over Panel,BrowserAI: L3: REQ-L3-AI-BROWSER-INJECTION-001 / REQ-L3-BG-TAB-CONTROL-001<br/>REQ-L3-SP-QUESTION-CLEAR-001


.. mermaid::

    sequenceDiagram
        title Direct AI Request
        participant Panel as Side Panel
        participant Worker as Service Worker
        participant Provider as API or Ollama
        Panel->>Worker: Submit prompt and mode
        Worker->>Provider: Send provider request
        Provider-->>Worker: Stream or return text
        Worker-->>Panel: Deliver normalized response
        Note over Worker,Provider: L3: REQ-L3-BG-RUNTIME-DISPATCH-001 / REQ-L3-AI-API-PROVIDERS-001<br/>REQ-L3-AI-OLLAMA-001


.. mermaid::

    sequenceDiagram
        title Recommendation Catalog Sync
        participant Panel as Side Panel
        participant Storage as Local Storage
        participant API as Backend API
        Panel->>Storage: Load bundled and cached catalogs
        Panel->>API: Request updates from current version
        API-->>Panel: Return full catalog or delta
        Panel->>Storage: Merge and persist updates
        Panel-->>Panel: Render catalog
        Note over Panel,API: L3: REQ-L3-SP-CATALOG-INITIALIZATION-001 / REQ-L3-SP-CATALOG-DELTA-MERGE-001<br/>REQ-L3-BS-SYNC-FULL-CATALOG-001 / REQ-L3-BS-SYNC-EMPTY-CATALOG-001<br/>REQ-L3-BS-SYNC-MINOR-DELTA-001


.. mermaid::

    sequenceDiagram
        title Administrator Catalog Update
        participant Admin
        participant API as Backend API
        participant Validator
        participant Files as Catalog Files
        Admin->>API: Submit token and catalog version
        API->>Validator: Authenticate and validate
        Validator-->>API: Accept valid update
        API->>Files: Atomically write current and versioned catalogs
        API-->>Admin: Return update result
        Note over API,Files: L3: REQ-L3-BS-UPDATE-ADMIN-AUTHENTICATION-001<br/>REQ-L3-BS-UPDATE-VALIDATION-001 / REQ-L3-BS-UPDATE-ATOMIC-WRITE-001


.. mermaid::

    sequenceDiagram
        title Settings and Voice Input
        participant User
        participant Panel as Side Panel
        participant Storage as Local Storage
        participant Speech as Browser Speech Recognition
        Panel->>Storage: Read and persist preferences
        User->>Speech: Start voice input
        Speech-->>Panel: Append recognized transcript
        Note over Panel,Storage: L3: REQ-L3-SP-LOOKBACK-PERSISTENCE-001 / REQ-L3-SP-AI-PREFERENCE-PERSISTENCE-001<br/>REQ-L3-SP-AI-URL-PERSISTENCE-001 / REQ-L3-SP-CONTEXT-VISIBILITY-001<br/>REQ-L3-SP-VOICE-INPUT-001


.. mermaid::

    sequenceDiagram
        title Privacy-Safe Diagnostics
        participant Extension
        participant API as Backend API
        participant Log as Diagnostic Log
        Extension->>API: Send non-production metadata
        API->>Log: Record method, path, status, size, duration
        Note over Extension,Log: L3: REQ-L3-SP-DIAGNOSTICS-001 / REQ-L3-BS-HTTP-LOGGING-001


.. mermaid::
    
    sequenceDiagram
        title Planned Consent-Based Response Submission
        participant User
        participant Panel as Side Panel
        participant API as Backend API
        participant Store as Privacy-Safe Storage
        User->>Panel: Grant explicit consent
        Panel->>API: Submit question, timestamp, response, policy
        API->>Store: Validate and persist allowed fields
        API-->>Panel: Return acceptance or rejection
        Note over Panel,Store: L3: REQ-L3-SP-RESPONSE-CONSENT-001 / REQ-L3-SP-RESPONSE-PAYLOAD-001<br/>REQ-L3-BS-STORAGE-FIELD-VALIDATION-001 / REQ-L3-BS-STORAGE-CONSENT-CHECK-001<br/>REQ-L3-BS-STORAGE-PRIVACY-PERSISTENCE-001

