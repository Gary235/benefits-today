#!/usr/bin/env bash
# Build, serve with vite preview (detached) and expose via cloudflared quick tunnel.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-4318}"
mkdir -p logs
"$(dirname "$0")/stop-public.sh" >/dev/null 2>&1 || true
npm run build >logs/build.log 2>&1
setsid nohup npx vite preview --host 127.0.0.1 --port "$PORT" --strictPort >logs/preview.log 2>&1 &
echo $! >logs/preview.pid
for i in $(seq 1 30); do curl -sf "http://127.0.0.1:$PORT/" >/dev/null && break; sleep 1; done
setsid nohup /usr/local/bin/cloudflared tunnel --no-autoupdate --url "http://localhost:$PORT" >logs/tunnel.log 2>&1 &
echo $! >logs/tunnel.pid
for i in $(seq 1 40); do
  URL=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' logs/tunnel.log | head -1 || true)
  [ -n "$URL" ] && break; sleep 1
done
echo "${URL:-}" >logs/public-url.txt
setsid nohup "$(dirname "$0")/watchdog.sh" >>logs/watchdog.log 2>&1 &
echo $! >logs/watchdog.pid
echo "Public URL: ${URL:-not found, see logs/tunnel.log}"
