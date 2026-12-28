#!/bin/bash
# Local preview only. Binds loopback so the static tree is not exposed on the LAN.
# Does not kill other processes.

set -euo pipefail

if ! command -v python3 >/dev/null 2>&1; then
    echo "Python 3 is required but not installed."
    exit 1
fi

echo "Serving $(pwd) at http://127.0.0.1:4000"
echo "Press Ctrl+C to stop."
exec python3 -m http.server 4000 --bind 127.0.0.1
