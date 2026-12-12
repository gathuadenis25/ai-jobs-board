import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { and, eq, isNull, or, lt, sql } from "drizzle-orm";
import { authorizedCron } from "@/lib/cron";
import { digestEmailHtml, emailEnabled, sendEmail } from "@/lib/email";
import { getJobsSince } from "@/lib/queries";
import { SITE } from "@/lib/site";

export const maxDuration = 300;

/** Weekly digest: new roles from the last 7 days in each subscriber's chosen categories. */
export async function GET(req: Request) {
  if (!authorizedCron(req)) return new Response("Unauthorized", { status: 401 });
  if (!emailEnabled()) return Response.json({ skipped: "RESEND_API_KEY not set" });
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const list = await db.query.subscribers.findMany({
    where: and(
      eq(subscribers.confirmed, true),
      isNull(subscribers.unsubscribedAt),
      or(isNull(subscribers.lastSentAt), lt(subscribers.lastSentAt, sql`now() - interval '6 days'`)),
    ),
    limit: 2000,
  });
  const cache = new Map<string, Awaited<ReturnType<typeof getJobsSince>>>();
  let sent = 0;
  let failed = 0;
  for (const s of list) {
    const key = [...s.categories].sort().join(",");
    if (!cache.has(key)) cache.set(key, await getJobsSince(since, s.categories, 15));
    const jobs = cache.get(key)!;
    if (!jobs.length) continue;
    const unsub = `${SITE.url}/unsubscribe?t=${s.token}`;
    try {
      await sendEmail(s.email, `${jobs.length} new AI training roles this week`, digestEmailHtml(jobs, unsub), `${SITE.url}/api/unsubscribe?oneclick=1&t=${s.token}`);
      await db.update(subscribers).set({ lastSentAt: new Date() }).where(eq(subscribers.id, s.id));
      sent++;
      await new Promise((r) => setTimeout(r, 120)); // stay under provider rate limits
    } catch (e) {
      failed++;
      console.error("digest send failed", s.email, e);
    }
  }
  return Response.json({ subscribers: list.length, sent, failed });
}
