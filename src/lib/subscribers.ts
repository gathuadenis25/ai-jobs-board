import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { confirmEmailHtml, emailEnabled, sendEmail } from "./email";
import { SITE } from "./site";

function newToken() {
  return crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

export async function subscribe(email: string, categories: string[], source?: string, country?: string | null) {
  const clean = email.trim().toLowerCase();
  const existing = await db.query.subscribers.findFirst({ where: eq(subscribers.email, clean) });
  if (existing) {
    const merged = Array.from(new Set([...existing.categories, ...categories]));
    await db
      .update(subscribers)
      .set({ categories: merged, unsubscribedAt: null })
      .where(eq(subscribers.id, existing.id));
    return { status: existing.confirmed ? "updated" : "pending" };
  }
  const token = newToken();
  const autoConfirm = !emailEnabled();
  await db.insert(subscribers).values({ email: clean, categories, source, country, token, confirmed: autoConfirm });
  if (!autoConfirm) {
    await sendEmail(clean, `Confirm your ${SITE.name} job alerts`, confirmEmailHtml(`${SITE.url}/unsubscribe?action=confirm&t=${token}`));
    return { status: "pending" };
  }
  return { status: "confirmed" };
}

export async function confirmByToken(token: string) {
  const r = await db.update(subscribers).set({ confirmed: true }).where(eq(subscribers.token, token)).returning({ id: subscribers.id });
  return r.length > 0;
}

export async function unsubscribeByToken(token: string) {
  const r = await db
    .update(subscribers)
    .set({ unsubscribedAt: new Date() })
    .where(eq(subscribers.token, token))
    .returning({ id: subscribers.id });
  return r.length > 0;
}
