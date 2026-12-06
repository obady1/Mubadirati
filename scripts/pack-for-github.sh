#!/usr/bin/env bash
# =====================================================================
#  Pack Mubadirati project (with AI Assistant + image fixes) for GitHub
#  upload — clean ZIP without dev artifacts.
#  Output: /home/z/my-project/download/mubadirati.zip
# =====================================================================
set -euo pipefail

PROJECT_DIR="/home/z/my-project"
OUTPUT_DIR="/home/z/my-project/download"
OUTPUT_FILE="${OUTPUT_DIR}/mubadirati.zip"

mkdir -p "$OUTPUT_DIR"
rm -f "$OUTPUT_FILE"

cd "$PROJECT_DIR"

# Exclude dev artifacts, build output, db files, env files, the workspace
# backup of the original project, test uploads, and the output dir itself.
zip -r -q "$OUTPUT_FILE" . \
  -x "node_modules/*" \
  -x ".next/*" \
  -x ".git/*" \
  -x "skills/*" \
  -x "analysis/*" \
  -x "upload/*" \
  -x "tool-results/*" \
  -x "agent-ctx/*" \
  -x "workspace/*" \
  -x "download/*" \
  -x "tests/*" \
  -x "examples/*" \
  -x "mini-services/*" \
  -x ".zscripts/*" \
  -x ".z-ai-config/*" \
  -x ".claude/*" \
  -x ".cursor/*" \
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
echo ""
echo "Top-level entries:"
unzip -l "$OUTPUT_FILE" | awk 'NR>3 && NR<30 {print "  " $4}' | grep -v "/$" | head -20
echo "  ..."
echo ""
echo "Directories:"
unzip -l "$OUTPUT_FILE" | awk '{print $4}' | grep "/$" | grep -v "^./$" | head -25
