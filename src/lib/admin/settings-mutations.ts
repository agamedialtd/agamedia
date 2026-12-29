import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { homepageSectionValues, type HomepageSections } from "@/content/site-settings";

/**
 * The one write path for the homepage switches. Both keys are written every
 * time, so turning a section off is as durable as turning it on.
 */
export async function saveHomepageSections(sections: HomepageSections): Promise<void> {
  const rows = homepageSectionValues(sections);

  await getDb()
    .insert(siteSettings)
    .values(rows)
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value: sql`excluded.value`, updatedAt: sql`now()` },
    });
}
