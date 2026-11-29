#!/usr/bin/env bash
# =====================================================================
#  Pack Mubadirati project (with AI Assistant + image fixes) for GitHub
#  upload — clean ZIP without dev artifacts.
#  Output: ./mubadirati.zip
# =====================================================================
set -euo pipefail

OUTPUT_DIR="${1:-./dist}"
OUTPUT_FILE="${OUTPUT_DIR}/mubadirati.zip"

mkdir -p "$OUTPUT_DIR"
rm -f "$OUTPUT_FILE"

# Exclude dev artifacts, build output, db files, env files, test uploads,
# and platform-specific sandbox dirs. Keep all source, docs, public assets.
zip -r -q "$OUTPUT_FILE" . \
  -x "node_modules/*" \
  -x ".next/*" \
  -x ".git/*" \
  -x "dist/*" \
  -x "db/*.db" \
  -x "db/*.db-journal" \
  -x "public/uploads/*" \
  -x "*.log" \
  -x "dev.log" \
  -x "server.log" \
  -x ".env" \
  -x ".env.local" \
  -x ".env.production" \
  -x ".env.production.local" \
  -x "bun.lock"

# Verify
echo "✓ ZIP created at: $OUTPUT_FILE"
echo "  Size: $(du -h "$OUTPUT_FILE" | cut -f1)"
echo "  File count: $(unzip -l "$OUTPUT_FILE" | tail -1 | awk '{print $2}')"
