#!/usr/bin/env bash
# Starts the whole stack with Docker Compose and checks it end to end through nginx.
set -euo pipefail

BASE="http://localhost:${FRONTEND_PORT:-8080}"

docker compose up -d --build --wait

echo "Health:"
curl -fsS "$BASE/api/health"; echo

echo "Create a plant:"
ID=$(curl -fsS -X POST "$BASE/api/plants" \
  -H 'Content-Type: application/json' \
  -d '{"name":"CI test plant","waterEveryDays":1,"lastWatered":"2020-01-01"}' \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')
echo "$ID"

echo "Plant is listed and thirsty:"
curl -fsS "$BASE/api/plants" | grep -q '"isThirsty":true'

echo "Water it:"
curl -fsS -X POST "$BASE/api/plants/$ID/water" | grep -q '"isThirsty":false'

echo "Delete it:"
test "$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$BASE/api/plants/$ID")" = 204

echo "Frontend page is served:"
curl -fsS "$BASE/" | grep -q '<title>PlantPal</title>'

echo "Smoke test passed"
