#!/usr/bin/env bash
cd "$(dirname "$0")/.."
PORT="${PORT:-4318}"
for f in logs/watchdog.pid logs/tunnel.pid logs/preview.pid; do
  if [ -f "$f" ]; then kill -- "-$(cat "$f")" 2>/dev/null || kill "$(cat "$f")" 2>/dev/null || true; rm -f "$f"; fi
done
# make sure nothing is left listening on the preview port
pids=$(ss -ltnp "sport = :$PORT" 2>/dev/null | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u)
[ -n "$pids" ] && kill $pids 2>/dev/null || true
echo stopped
