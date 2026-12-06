// =====================================================================
//  backfill-search-text.ts
//  Rebuilds the `searchText` column for every Opportunity, Initiative
//  and Organization from their current fields (title, description,
//  skills, city/district, category/org name, image title/caption).
//  Run once after the batch-3 migration, and again any time you rename
//  an organization or category outside the normal API path.
//
//   bun run scripts/backfill-search-text.ts
// =====================================================================
import { PrismaClient } from "@prisma/client";
import {
  buildOpportunitySearchText,
  buildInitiativeSearchText,
  buildOrganizationSearchText,
} from "../src/lib/search";

const db = new PrismaClient();

async function main() {
  // Opportunities
  const opps = await db.opportunity.findMany({
    include: { organization: { select: { name: true } }, category: { select: { name: true } } },
  });
  for (const o of opps) {
    await db.opportunity.update({
      where: { id: o.id },
      data: {
        searchText: buildOpportunitySearchText({
          title: o.title,
          description: o.description,
          skillsNeeded: o.skillsNeeded,
          city: o.city,
          district: o.district,
          categoryName: o.category?.name ?? null,
          organizationName: o.organization?.name ?? null,
          imageTitle: o.imageTitle,
          imageCaption: o.imageCaption,
        }),
      },
    });
  }
  console.log(`✓ rebuilt searchText for ${opps.length} opportunities`);

  // Initiatives
  const inits = await db.initiative.findMany({
    include: { owner: { select: { name: true } }, category: { select: { name: true } } },
  });
  for (const i of inits) {
    await db.initiative.update({
      where: { id: i.id },
      data: {
        searchText: buildInitiativeSearchText({
          title: i.title,
          description: i.description,
          city: i.city,
          district: i.district,
          categoryName: i.category?.name ?? null,
          ownerName: i.owner?.name ?? null,
          imageTitle: i.imageTitle,
          imageCaption: i.imageCaption,
        }),
      },
    });
  }
  console.log(`✓ rebuilt searchText for ${inits.length} initiatives`);

  // Organizations
  const orgs = await db.organization.findMany();
  for (const o of orgs) {
    await db.organization.update({
      where: { id: o.id },
      data: {
        searchText: buildOrganizationSearchText({
          name: o.name,
          description: o.description,
          city: o.city,
          district: o.district,
          logoTitle: o.logoTitle,
        }),
      },
    });
  }
  console.log(`✓ rebuilt searchText for ${orgs.length} organizations`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
