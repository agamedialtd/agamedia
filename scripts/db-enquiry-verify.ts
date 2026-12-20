import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { loadEnvFile } from "@/lib/env-file";

/**
 * Stage 11 verification. `npm run db:enquiry` prints counts and the latest
 * reference (never a name, email or answer). `npm run db:enquiry:clear` removes
 * rows created with a reserved `@example.test` address, including cascaded
 * answers and notifications, so an end-to-end test leaves no trace.
 */
async function main() {
  loadEnvFile();

  const url = process.env.DATABASE_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }

  const db = drizzle(neon(url));
  const clear = process.argv.includes("--clear");

  if (clear) {
    const removed = (await db.execute(sql`
      delete from enquiry where email like '%@example.test' returning reference
    `)) as unknown as { rows: Array<{ reference: string }> };
    console.log(`test enquiries removed: ${removed.rows.length}`);
    return;
  }

  const counts = (await db.execute(sql`
    select
      (select count(*)::int from enquiry) as enquiries,
      (select count(*)::int from enquiry_answer) as answers,
      (select count(*)::int from admin_notification) as notifications,
      (select count(*)::int from admin_notification where read_at is null) as unread
  `)) as unknown as {
    rows: Array<{ enquiries: number; answers: number; notifications: number; unread: number }>;
  };

  const latest = (await db.execute(sql`
    select e.id, e.reference, e.status, e.created_at, e.enquiry_type,
      (e.budget is not null) as has_budget,
      (select count(*)::int from enquiry_answer a where a.enquiry_id = e.id) as answers,
      (select count(*)::int from admin_notification n where n.enquiry_id = e.id) as notifications
    from enquiry e
    order by e.created_at desc
    limit 1
  `)) as unknown as {
    rows: Array<{
      id: string;
      reference: string;
      status: string;
      created_at: string;
      enquiry_type: string | null;
      has_budget: boolean;
      answers: number;
      notifications: number;
    }>;
  };

  const summary = counts.rows[0];
  console.log(
    `enquiries: ${summary?.enquiries ?? 0} · answers: ${summary?.answers ?? 0} · notifications: ${summary?.notifications ?? 0} (unread ${summary?.unread ?? 0})`,
  );

  const newest = latest.rows[0];
  if (!newest) {
    console.log("latest: none");
    return;
  }

  const keys = (await db.execute(sql`
    select question_key from enquiry_answer where enquiry_id = ${newest.id} order by created_at, question_key
  `)) as unknown as { rows: Array<{ question_key: string }> };

  console.log(
    `latest: ${newest.reference} · ${newest.status} · ${newest.enquiry_type ?? "no type"} · budget ${newest.has_budget ? "set" : "unset"} · ${newest.created_at}`,
  );
  console.log(`answers: ${keys.rows.map((row) => row.question_key).join(", ")}`);
  console.log(`notifications: ${newest.notifications}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
