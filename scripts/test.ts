// =====================================================================
//  Mubadirati — lightweight test runner (no external test framework)
//  Run with: bun run scripts/test.ts   (or: npm test)
//  Each batch appends its test group here. A group is a list of
//  { name, run } entries; run() throws on failure.
// =====================================================================

import assert from "node:assert";
import { resolveZaiConfigFromEnv } from "../src/lib/assistant/config";
import { normalizeArabic, findGovernorate, isValidGovernorate } from "../src/lib/locations";
import { validateDateRange, toDateISO } from "../src/lib/datetime";
import { buildOpportunitySearchText, normalizeQuery } from "../src/lib/search";
import {
  VolunteerVerificationSchema,
  OrganizationVerificationSchema,
  isVerified,
} from "../src/lib/verification";
import { extractBucketKeyFromUrl } from "../src/lib/storage";

type Case = { name: string; run: () => void | Promise<void> };
const groups: { group: string; cases: Case[] }[] = [];

function group(name: string, cases: Case[]) {
  groups.push({ group: name, cases });
}

// ---- Batch 1: Assistant config resolution (pure, no network) ----
group("assistant/config", [
  {
    name: "returns null when no env vars are set",
    run: () => assert.equal(resolveZaiConfigFromEnv({}), null),
  },
  {
    name: "returns null when token is missing",
    run: () =>
      assert.equal(
        resolveZaiConfigFromEnv({ ZAI_BASE_URL: "https://x", ZAI_API_KEY: "k" }),
        null
      ),
  },
  {
    name: "returns a config when all required vars are present",
    run: () => {
      const c = resolveZaiConfigFromEnv({
        ZAI_BASE_URL: "https://api.example/v1",
        ZAI_API_KEY: "key",
        ZAI_TOKEN: "tok",
      });
      assert.ok(c, "expected a config");
      assert.equal(c.baseUrl, "https://api.example/v1");
      assert.equal(c.apiKey, "key");
      assert.equal(c.token, "tok");
    },
  },
  {
    name: "forwards optional chatId/userId when provided",
    run: () => {
      const c = resolveZaiConfigFromEnv({
        ZAI_BASE_URL: "https://x",
        ZAI_API_KEY: "k",
        ZAI_TOKEN: "t",
        ZAI_CHAT_ID: "chat1",
        ZAI_USER_ID: "u1",
      });
      assert.equal(c.chatId, "chat1");
      assert.equal(c.userId, "u1");
    },
  },
]);

// ---- Batch 2: Yemen locations + dates ----
group("locations/normalization", [
  {
    name: "normalizeArabic unifies alef/teh-marbuta/yeh and strips tashkil",
    run: () => {
      assert.equal(normalizeArabic("مأرب"), normalizeArabic("مارب"));
      assert.equal(normalizeArabic("الحديدة"), normalizeArabic("الحديده"));
      assert.equal(normalizeArabic("إب"), normalizeArabic("اب"));
      assert.equal(normalizeArabic("صنعاء"), normalizeArabic("صنعاء"));
    },
  },
  {
    name: "findGovernorate resolves spelling variants to canonical record",
    run: () => {
      const g = findGovernorate("مأرب");
      assert.ok(g, "expected مأرب to resolve");
      assert.equal(g.ar, "مارب");
      assert.equal(g.pcode, "YE26");
    },
  },
  {
    name: "isValidGovernorate rejects foreign cities",
    run: () => {
      assert.ok(isValidGovernorate("صنعاء"));
      assert.ok(isValidGovernorate("عدن"));
      assert.ok(!isValidGovernorate("الرياض"));
      assert.ok(!isValidGovernorate("دبي"));
    },
  },
]);

group("datetime/range", [
  {
    name: "validateDateRange rejects end before start",
    run: () => {
      assert.ok(validateDateRange("2026-12-10", "2026-12-05"));
      assert.equal(validateDateRange("2026-12-05", "2026-12-10"), null);
      assert.equal(validateDateRange("", "2026-12-10"), null);
    },
  },
  {
    name: "toDateISO canonicalizes to yyyy-MM-dd",
    run: () => {
      assert.equal(toDateISO("2026-12-05"), "2026-12-05");
      assert.equal(toDateISO("05/12/2026"), "2026-12-05");
      assert.equal(toDateISO(""), "");
    },
  },
]);

// ---- Batch 3: search normalization ----
group("search/normalization", [
  {
    name: "buildOpportunitySearchText includes title, image title, caption, org",
    run: () => {
      const s = buildOpportunitySearchText({
        title: "تطوع في تدريس اللغة العربية",
        description: "",
        organizationName: "جمعية نور التعليمية",
        imageTitle: "فصل دراسي",
        imageCaption: "دروس المساء",
      });
      // normalized text contains all normalized parts
      assert.ok(s.includes(normalizeArabic("تطوع في تدريس اللغة العربية")));
      assert.ok(s.includes(normalizeArabic("فصل دراسي")));
      assert.ok(s.includes(normalizeArabic("دروس المساء"))); // normalize ة→ه, ى→ي
      assert.ok(s.includes(normalizeArabic("جمعية نور التعليمية")));
    },
  },
  {
    name: "normalizeQuery matches searchText across spelling variants",
    run: () => {
      const s = buildOpportunitySearchText({ title: "مأرب", description: "" });
      assert.ok(s.includes(normalizeQuery("مارب")));
      assert.ok(s.includes(normalizeQuery("مأرب")));
    },
  },
]);

// ---- Batch 4: verification ----
group("verification/schemas", [
  {
    name: "isVerified is true only for APPROVED",
    run: () => {
      assert.equal(isVerified("APPROVED"), true);
      assert.equal(isVerified("PENDING"), false);
      assert.equal(isVerified("NONE"), false);
      assert.equal(isVerified(null), false);
    },
  },
  {
    name: "volunteer phone must be Yemeni (+967)",
    run: () => {
      const ok = VolunteerVerificationSchema.safeParse({
        fullName: "أحمد علي", phone: "+967737123456", city: "صنعاء", reference: "تزكية",
      });
      assert.ok(ok.success, "valid payload should pass");
      const bad = VolunteerVerificationSchema.safeParse({
        fullName: "أحمد", phone: "05551234567", city: "صنعاء", reference: "تزكية",
      });
      assert.ok(!bad.success, "non-Yemeni phone should fail");
    },
  },
  {
    name: "unregistered org requires at least 2 evidence items",
    run: () => {
      const bad = OrganizationVerificationSchema.safeParse({ registered: false, evidence: [{ kind: "endorsement", detail: "واحد" }] });
      assert.ok(!bad.success, "1 evidence should fail");
      const ok = OrganizationVerificationSchema.safeParse({
        registered: false,
        evidence: [
          { kind: "endorsement", detail: "تزكية من جمعية" },
          { kind: "activityLink", detail: "رابط نشاط", url: "https://example.org" },
        ],
      });
      assert.ok(ok.success, "2 evidence should pass");
    },
  },
]);

// ---- Deferred: signed document URLs ----
group("verification/documents", [
  {
    name: "extractBucketKeyFromUrl returns null for non-Supabase URLs",
    run: () => {
      // Supabase not configured in test env → returns null regardless.
      assert.equal(extractBucketKeyFromUrl("https://example.com/x.jpg"), null);
      assert.equal(extractBucketKeyFromUrl("/uploads/x.webp"), null);
    },
  },
]);

// ---- Runner ----
let failed = 0;
let passed = 0;
for (const g of groups) {
  console.log(`\n— ${g.group} —`);
  for (const c of g.cases) {
    try {
      c.run();
      console.log(`  ✓ ${c.name}`);
      passed++;
    } catch (e) {
      console.error(`  ✗ ${c.name}`);
      console.error(`     ${(e as Error).message}`);
      failed++;
    }
  }
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
