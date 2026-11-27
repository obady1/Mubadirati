#!/usr/bin/env bash
# =====================================================================
#  Mubadirati — Git initialization helper
#  Run this AFTER extracting mubadirati.zip on your machine.
#  It initializes git, creates an initial commit, and prepares the repo
#  for pushing to GitHub. It does NOT push automatically — you do that
#  manually so you can review the commit first.
# =====================================================================

set -euo pipefail

# Sanity check
if [ ! -f "package.json" ]; then
  echo "ERROR: Run this script from the project root (where package.json is)."
  exit 1
fi
if [ -d ".git" ]; then
  echo "NOTE: .git already exists. This script will continue but won't re-init."
else
  echo "→ Initializing git repository..."
  git init -q
  git branch -M main
fi

echo "→ Staging all files..."
git add -A

echo "→ Creating initial commit..."
git commit -q -m "feat: initial release of Mubadirati volunteer platform

- Next.js 16 (App Router) + TypeScript + Tailwind 4 + shadcn/ui
- Prisma ORM with SQLite (dev) / PostgreSQL (prod)
- JWT auth with bcrypt + httpOnly cookies
- 21 pages (public, dashboard, admin)
- 30 API endpoints with role-based access control
- Full Arabic RTL with IBM Plex Sans Arabic
- Independent of the original engage.pointsoflight.org site" || true

echo ""
echo "✅ Done. Next steps:"
echo ""
echo "1. Create an empty repo on GitHub: https://github.com/new"
echo "   Name it 'mubadirati' (or any name you like)."
echo "   Do NOT initialize with README/.gitignore — leave it empty."
echo ""
echo "2. Link your local repo to GitHub (replace YOUR_USERNAME):"
echo "   git remote add origin https://github.com/YOUR_USERNAME/mubadirati.git"
echo "   git push -u origin main"
echo ""
echo "3. (Optional) Install dependencies locally for development:"
echo "   bun install   # or: npm install"
echo "   bun run db:push"
echo "   bun run db:seed"
echo "   bun run dev"
echo ""
echo "4. Deploy to Vercel (recommended):"
echo "   https://vercel.com/new  →  import the GitHub repo  →  set env vars from .env.example"
echo ""
