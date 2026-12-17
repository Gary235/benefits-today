#!/usr/bin/env bash
# Keeps the vite preview server and the cloudflared quick tunnel alive. Restarts whichever died; the tunnel URL changes on restart (see logs/public-url.txt).
cd "$(dirname "$0")/.."
PORT="${PORT:-4318}"
alive() { [ -f "$1" ] && kill -0 "$(cat "$1")" 2>/dev/null; }
start_preview() {
  setsid nohup npx vite preview --host 127.0.0.1 --port "$PORT" --strictPort >>logs/preview.log 2>&1 &
  echo $! >logs/preview.pid; sleep 4
}
start_tunnel() {
  : >logs/tunnel.log
  setsid nohup /usr/local/bin/cloudflared tunnel --no-autoupdate --url "http://localhost:$PORT" >logs/tunnel.log 2>&1 &
  echo $! >logs/tunnel.pid
  for _ in $(seq 1 40); do
    URL=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' logs/tunnel.log | head -1 || true)
    [ -n "$URL" ] && break; sleep 1
  done
  echo "${URL:-}" >logs/public-url.txt
  echo "$(date -Is) tunnel restarted: ${URL:-none}" >>logs/watchdog.log
}
while true; do
  if ! alive logs/preview.pid || ! curl -sf -m 5 "http://127.0.0.1:$PORT/" >/dev/null; then
    echo "$(date -Is) preview down, restarting" >>logs/watchdog.log
    [ -f logs/preview.pid ] && kill -- "-$(cat logs/preview.pid)" 2>/dev/null
    start_preview
  fi
  if ! alive logs/tunnel.pid; then
    echo "$(date -Is) tunnel down, restarting" >>logs/watchdog.log
    start_tunnel
  fi
  sleep 20
done
