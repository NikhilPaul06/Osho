#!/bin/sh
# Smoke test: chal rahe container ke pages 200 dete hain?
set -e
URL="${1:-http://localhost:8081}"

# Container start hone ka wait (max 20 sec)
for i in 1 2 3 4 5 6 7 8 9 10; do
  curl -fs "$URL/health.html" >/dev/null && break
  echo "waiting..."; sleep 2
done

for page in / /style.css /app.js /lectures.js; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$URL$page")
  [ "$code" = 200 ] || { echo "FAIL: $page gave $code"; exit 1; }
  echo "ok: $page"
done
echo "PASS: smoke test"