#!/bin/bash
# Test the standalone server with a temp DATA_DIR
cd /home/z/my-project/.zcode/stage || exit 1
export DATA_DIR=/tmp/zcode-test
rm -rf "$DATA_DIR"
mkdir -p "$DATA_DIR"
export PORT=3000
export HOSTNAME=0.0.0.0
export NODE_ENV=production
export DATABASE_URL=""
export JWT_SECRET="mubadirati-preview-jwt-secret-dev-only-32chars-min-change-in-real-production"
export NEXT_PUBLIC_APP_URL="https://mubadirati.space-z.ai"
export NEXT_TELEMETRY_DISABLED=1

# Run start.sh
node server.js > /tmp/zcode-server.log 2>&1 &
SRV_PID=$!
sleep 8

# Check
CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:3000/)
echo "HTTP $CODE"
echo "--- LOG ---"
tail -10 /tmp/zcode-server.log 2>&1

# Cleanup
kill $SRV_PID 2>/dev/null
wait $SRV_PID 2>/dev/null
