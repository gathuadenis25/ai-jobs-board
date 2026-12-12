import { db } from "@/db";
import { clicks } from "@/db/schema";
import { getJobById } from "@/lib/go";
import { buildReferralUrl } from "@/lib/referral";
import { requestMeta, sourceFrom } from "@/lib/request";
import { hostOf } from "@/lib/utils";

export async function GET(req: Request, ctx: RouteContext<"/go/[id]">) {
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const job = Number.isFinite(Number(id)) ? await getJobById(Number(id)) : null;
  if (!job) return Response.redirect(new URL("/jobs", url), 302);
  const target = buildReferralUrl(job.company, job) ?? new URL(`/jobs/${job.slug}`, url).toString();
  const meta = requestMeta(req);
  if (meta.device !== "bot") {
    await db
      .insert(clicks)
      .values({
        jobId: job.id,
        companyId: job.companyId,
        fromPath: url.searchParams.get("from")?.slice(0, 300) ?? null,
        source: sourceFrom(meta.referrer, url.searchParams.get("utm_source"), hostOf(process.env.NEXT_PUBLIC_SITE_URL) ?? undefined),
        country: meta.country,
        device: meta.device,
        visitorId: meta.vid,
      })
      .catch((e) => console.error("click log failed", e));
  }
  return new Response(null, { status: 302, headers: { Location: target, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
