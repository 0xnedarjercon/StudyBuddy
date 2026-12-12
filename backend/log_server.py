from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from datetime import datetime
from pathlib import Path

LOG_FILE = Path(__file__).resolve().parent.parent / "logs" / "extension_debug.log"

class LogHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_POST(self):
        if self.path == "/log":
            content_length = int(self.headers.get("Content-Length", 0))
            raw_body = self.rfile.read(content_length).decode("utf-8", errors="ignore")

            try:
                data = json.loads(raw_body)
                source = data.get("source", "unknown")
                message = data.get("message", "")
                extra = data.get("data", "")
            except json.JSONDecodeError:
                source = "raw"
                message = raw_body
                extra = ""

            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            log_line = f"[{timestamp}] [{source}] {message} {json.dumps(extra) if extra else ''}\n"

            with open(LOG_FILE, "a", encoding="utf-8") as f:
                f.write(log_line)

            print(log_line, end="")  # Also print live in your terminal

            self.send_response(200)
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(b'{"ok":true}')
        else:
            self.send_response(404)
            self.end_headers()

    # Silence default noisy HTTP request logs
    def log_message(self, format, *args):
        pass

if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 8765), LogHandler)
    print(f"Logging server listening on http://127.0.0.1:8765 -> writing to {LOG_FILE}")
    server.serve_forever()
