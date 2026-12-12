import { z } from "zod";
import { subscribe } from "@/lib/subscribers";
import { requestMeta } from "@/lib/request";
import { CATEGORIES } from "@/lib/site";

const Body = z.object({
  email: z.email().max(200),
  categories: z.array(z.string()).max(20).optional(),
  source: z.string().max(60).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  const valid = new Set<string>(CATEGORIES.map((c) => c.slug));
  const cats = (parsed.data.categories ?? []).filter((c) => valid.has(c));
  try {
    const r = await subscribe(parsed.data.email, cats, parsed.data.source, requestMeta(req).country);
    const message =
      r.status === "pending" ? "Almost done! Check your inbox to confirm." : r.status === "updated" ? "Your alerts are updated." : "You're in! Look out for your first alert.";
    return Response.json({ ok: true, message });
  } catch (e) {
    console.error("subscribe failed", e);
    return Response.json({ error: "We couldn't subscribe you right now. Please try again." }, { status: 500 });
  }
}
