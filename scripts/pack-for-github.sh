#!/usr/bin/env bash
# Pack Mubadirati project for GitHub upload — clean ZIP without dev artifacts.
set -euo pipefail

PROJECT_DIR="/home/z/my-project"
OUTPUT_DIR="/home/z/my-project/download"
OUTPUT_FILE="${OUTPUT_DIR}/mubadirati.zip"

mkdir -p "$OUTPUT_DIR"
rm -f "$OUTPUT_FILE"

cd "$PROJECT_DIR"

# Use zip with explicit exclude patterns (more reliable than --exclude-from on some systems)
zip -r -q "$OUTPUT_FILE" . \
  -x "node_modules/*" \
  -x ".next/*" \
  -x ".git/*" \
  -x "skills/*" \
  -x "analysis/*" \
  -x "upload/*" \
  -x "tool-results/*" \
  -x "agent-ctx/*" \
  -x ".zscripts/*" \
  -x ".z-ai-config/*" \
  -x ".claude/*" \
  -x "db/*.db" \
  -x "db/*.db-journal" \
  -x "*.log" \
  -x "dev.log" \
  -x "server.log" \
  -x ".env" \
  -x ".env.local" \
  -x ".env.production" \
  -x ".env.production.local" \
  -x "bun.lock" \
  -x "tests/*" \
  -x "examples/*" \
  -x "mini-services/*"

# Verify
echo "✓ ZIP created at: $OUTPUT_FILE"
echo "  Size: $(du -h "$OUTPUT_FILE" | cut -f1)"
echo "  File count: $(unzip -l "$OUTPUT_FILE" | tail -1 | awk '{print $2}')"
echo ""
echo "Top-level entries:"
unzip -l "$OUTPUT_FILE" | awk 'NR>3 && NR<30 {print "  " $4}' | grep -v "/$" | head -20
echo "  ..."
echo ""
echo "Directories:"
unzip -l "$OUTPUT_FILE" | awk '{print $4}' | grep "/$" | grep -v "^./$" | head -20
