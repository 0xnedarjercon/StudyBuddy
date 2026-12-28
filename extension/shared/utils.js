/**
 *
 * Sends diagnostic information to the local logging service.
 *
 * IMPL-extension/shared/utils.js/remoteLog
 * implements:REQ-L3-BS-HTTP-LOGGING-001
 * implements:REQ-L3-SP-DIAGNOSTICS-001
 *
 * Args:
 *   source (string): Component emitting the diagnostic.
 *   message (string): Diagnostic message without sensitive content.
 *   data (any, optional): Additional non-sensitive diagnostic details.
 * Returns:
 *   None.
 * Raises:
 *   None.
 *
 */
function remoteLog(source, message, data = null) {
  fetch("http://127.0.0.1:8000/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, message, data }),
  }).catch(() => {});
}
