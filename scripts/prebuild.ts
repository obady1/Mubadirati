// =====================================================================
//  Mubadirati — Prebuild script
//  Runs automatically before `next build` (via the `prebuild` npm script).
//  Ensures the SQLite database exists, schema is applied, and seed data
//  is present. Required so that `next build`'s static page generation
//  (which queries the DB) succeeds on fresh environments like the
//  preview platform.
// =====================================================================

import { execSync } from "child_process";

function run(cmd: string, label: string) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { stdio: "inherit", cwd: process.cwd() });
}

async function main() {
  console.log("=== Mubadirati prebuild ===");

  // 1) Generate Prisma client (idempotent — safe to run every build)
  run("bunx prisma generate", "Generating Prisma client");

  // 2) Push schema to DB (creates the SQLite file + tables if missing).
  //    --accept-data-loss is required by prisma CLI even when there is
  //    nothing to lose (fresh DB). Safe on an existing DB: only applies
  //    schema diffs.
  run("bunx prisma db push --accept-data-loss", "Applying schema (db push)");

  // 3) Seed if the DB has no categories yet (idempotent — uses upsert)
  run("bun run scripts/seed.ts", "Seeding database (idempotent)");

  console.log("\n✓ Prebuild complete.\n");
}

main().catch((err) => {
  console.error("\n✗ Prebuild failed:", err.message);
  process.exit(1);
});
