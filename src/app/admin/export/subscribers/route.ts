import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { desc } from "drizzle-orm";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const list = await db.query.subscribers.findMany({ orderBy: [desc(subscribers.createdAt)] });
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    "email,categories,source,country,confirmed,unsubscribed_at,created_at",
    ...list.map((s) => [s.email, s.categories.join("|"), s.source, s.country, s.confirmed, s.unsubscribedAt?.toISOString(), s.createdAt.toISOString()].map(esc).join(",")),
  ].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="subscribers.csv"' } });
}
