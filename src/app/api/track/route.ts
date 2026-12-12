import { db } from "@/db";
import { pageViews } from "@/db/schema";
import { requestMeta, sourceFrom } from "@/lib/request";
import { hostOf } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const meta = requestMeta(req);
    if (meta.device === "bot") return new Response(null, { status: 204 });
    const path = String(body.path ?? "/").slice(0, 300);
    if (path.startsWith("/admin")) return new Response(null, { status: 204 });
    const self = hostOf(process.env.NEXT_PUBLIC_SITE_URL);
    const refHost = hostOf(body.referrer);
    await db.insert(pageViews).values({
      path,
      referrerHost: refHost && refHost !== self ? refHost : null,
      source: sourceFrom(body.referrer ?? null, body.utm ?? null, self ?? undefined),
      country: meta.country,
      device: meta.device,
      visitorId: String(body.vid ?? meta.vid ?? "").slice(0, 40) || null,
    });
  } catch {
    // analytics must never break the page
  }
  return new Response(null, { status: 204 });
}
