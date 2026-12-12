import { db } from "@/db";
import { clicks, companies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { buildReferralUrl } from "@/lib/referral";
import { requestMeta, sourceFrom } from "@/lib/request";
import { hostOf } from "@/lib/utils";

export async function GET(req: Request, ctx: RouteContext<"/go/company/[slug]">) {
  const { slug } = await ctx.params;
  const url = new URL(req.url);
  const company = await db.query.companies.findFirst({ where: eq(companies.slug, slug) });
  if (!company) return Response.redirect(new URL("/companies", url), 302);
  const target =
    (company.referralActive && company.referralFallbackUrl) || buildReferralUrl(company, null) || new URL(`/companies/${slug}`, url).toString();
  const meta = requestMeta(req);
  if (meta.device !== "bot") {
    await db
      .insert(clicks)
      .values({
        companyId: company.id,
        fromPath: url.searchParams.get("from")?.slice(0, 300) ?? `/companies/${slug}`,
        source: sourceFrom(meta.referrer, url.searchParams.get("utm_source"), hostOf(process.env.NEXT_PUBLIC_SITE_URL) ?? undefined),
        country: meta.country,
        device: meta.device,
        visitorId: meta.vid,
      })
      .catch((e) => console.error("click log failed", e));
  }
  return new Response(null, { status: 302, headers: { Location: target, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
