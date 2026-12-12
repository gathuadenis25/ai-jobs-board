"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { companies, earnings, jobs, posts, subscribers } from "@/db/schema";
import { ADMIN_COOKIE, checkPassword, createAdminToken, requireAdmin } from "@/lib/auth";
import { expireTags } from "@/lib/cached";
import { saveSettings, type SiteSettings } from "@/lib/settings";
import { syncAll, syncCompany } from "@/lib/sync";
import { guessCategory } from "@/lib/site";
import { slugify } from "@/lib/utils";

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
};
const num = (f: FormData, k: string) => {
  const v = str(f, k);
  return v != null && !isNaN(Number(v)) ? v : null;
};
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const list = (f: FormData, k: string) =>
  (str(f, k) ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

// ---------- auth ----------
export async function login(_: unknown, form: FormData) {
  const pw = String(form.get("password") ?? "");
  if (!checkPassword(pw)) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Wrong password." };
  }
  (await cookies()).set(ADMIN_COOKIE, await createAdminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ---------- companies ----------
export async function saveCompany(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id") || 0);
  const name = str(form, "name");
  if (!name) throw new Error("Name is required");
  const sourceConfigRaw = str(form, "sourceConfig");
  let sourceConfig: Record<string, string> | null = null;
  if (sourceConfigRaw) {
    try {
      sourceConfig = JSON.parse(sourceConfigRaw);
    } catch {
      throw new Error("Source settings must be valid JSON");
    }
  }
  const values = {
    name,
    slug: str(form, "slug") ?? slugify(name),
    website: str(form, "website"),
    logoUrl: str(form, "logoUrl"),
    tagline: str(form, "tagline"),
    description: str(form, "description"),
    categories: form.getAll("categories").map(String),
    countryNote: str(form, "countryNote"),
    paymentMethods: str(form, "paymentMethods"),
    screeningDifficulty: num(form, "screeningDifficulty") ? Number(num(form, "screeningDifficulty")) : null,
    rating: num(form, "rating"),
    pros: list(form, "pros"),
    cons: list(form, "cons"),
    referralActive: bool(form, "referralActive"),
    referralUrlTemplate: str(form, "referralUrlTemplate"),
    referralCode: str(form, "referralCode"),
    referralFallbackUrl: str(form, "referralFallbackUrl"),
    referralBonusNote: str(form, "referralBonusNote"),
    referralTermsUrl: str(form, "referralTermsUrl"),
    referralTermsNotes: str(form, "referralTermsNotes"),
    termsCheckedAt: str(form, "termsCheckedAt"),
    sourceType: str(form, "sourceType") ?? "manual",
    sourceToken: str(form, "sourceToken"),
    sourceUrl: str(form, "sourceUrl"),
    sourceConfig,
    syncEnabled: bool(form, "syncEnabled"),
    featured: bool(form, "featured"),
    published: bool(form, "published"),
    sortOrder: Number(num(form, "sortOrder") ?? 100),
    updatedAt: new Date(),
  };
  let newId = id;
  if (id) await db.update(companies).set(values).where(eq(companies.id, id));
  else [{ id: newId }] = await db.insert(companies).values(values).returning({ id: companies.id });
  expireTags("companies", "jobs");
  revalidatePath("/admin/companies");
  redirect(`/admin/companies/${newId}?saved=1`);
}

/** Quick update from the Referral links page. */
export async function saveReferral(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  await db
    .update(companies)
    .set({
      referralActive: bool(form, "referralActive"),
      referralCode: str(form, "referralCode"),
      referralUrlTemplate: str(form, "referralUrlTemplate"),
      referralFallbackUrl: str(form, "referralFallbackUrl"),
      updatedAt: new Date(),
    })
    .where(eq(companies.id, id));
  expireTags("companies");
  revalidatePath("/admin/links");
}

export async function deleteCompany(form: FormData) {
  await requireAdmin();
  if (form.get("confirm") !== "DELETE") return;
  await db.delete(companies).where(eq(companies.id, Number(form.get("id"))));
  expireTags("companies", "jobs");
  redirect("/admin/companies");
}

export async function runSync(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id") || 0);
  if (id) {
    const c = await db.query.companies.findFirst({ where: eq(companies.id, id) });
    if (c) await syncCompany(c);
  } else await syncAll();
  expireTags("jobs", "companies");
  revalidatePath("/admin", "layout");
}

// ---------- jobs ----------
export async function saveJob(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id") || 0);
  const title = str(form, "title");
  const companyId = Number(form.get("companyId"));
  if (!title || !companyId) throw new Error("Title and company are required");
  const description = str(form, "description");
  const values = {
    title,
    companyId,
    category: str(form, "category") ?? guessCategory(`${title} ${description ?? ""}`),
    summary: str(form, "summary"),
    description,
    location: str(form, "location"),
    remote: bool(form, "remote"),
    countries: (str(form, "countries") ?? "")
      .split(/[,\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^[A-Z]{2}$/.test(s)),
    payMin: num(form, "payMin"),
    payMax: num(form, "payMax"),
    payUnit: str(form, "payUnit") ?? "hour",
    currency: str(form, "currency") ?? "USD",
    applyUrl: str(form, "applyUrl"),
    validThrough: str(form, "validThrough") ? new Date(str(form, "validThrough")!) : null,
    status: str(form, "status") ?? "active",
    featured: bool(form, "featured"),
    updatedAt: new Date(),
  };
  let newId = id;
  if (id) await db.update(jobs).set(values).where(eq(jobs.id, id));
  else {
    const company = await db.query.companies.findFirst({ where: eq(companies.id, companyId) });
    const slug = `${slugify(`${title} ${company?.name ?? ""}`)}-${Math.random().toString(36).slice(2, 7)}`;
    [{ id: newId }] = await db.insert(jobs).values({ ...values, slug, source: "manual", externalId: `manual-${Date.now()}` }).returning({ id: jobs.id });
  }
  expireTags("jobs");
  revalidatePath("/admin/jobs");
  redirect(`/admin/jobs/${newId}?saved=1`);
}

export async function jobBulk(form: FormData) {
  await requireAdmin();
  const ids = form.getAll("ids").map(Number).filter(Boolean);
  const action = String(form.get("action"));
  if (!ids.length) return;
  if (action === "delete") await db.delete(jobs).where(inArray(jobs.id, ids));
  else if (action === "feature") await db.update(jobs).set({ featured: true }).where(inArray(jobs.id, ids));
  else if (action === "unfeature") await db.update(jobs).set({ featured: false }).where(inArray(jobs.id, ids));
  else if (["active", "hidden", "expired"].includes(action)) await db.update(jobs).set({ status: action }).where(inArray(jobs.id, ids));
  expireTags("jobs");
  revalidatePath("/admin/jobs");
}

export async function deleteDemoJobs() {
  await requireAdmin();
  await db.delete(jobs).where(eq(jobs.source, "demo"));
  expireTags("jobs");
  revalidatePath("/admin", "layout");
}

// ---------- guides ----------
export async function savePost(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id") || 0);
  const title = str(form, "title");
  if (!title) throw new Error("Title is required");
  const published = bool(form, "published");
  const existing = id ? await db.query.posts.findFirst({ where: eq(posts.id, id) }) : null;
  const values = {
    title,
    slug: str(form, "slug") ?? slugify(title),
    excerpt: str(form, "excerpt"),
    body: str(form, "body") ?? "",
    category: str(form, "category") ?? "Guides",
    coverUrl: str(form, "coverUrl"),
    seoTitle: str(form, "seoTitle"),
    seoDescription: str(form, "seoDescription"),
    published,
    publishedAt: published ? (existing?.publishedAt ?? new Date()) : null,
    updatedAt: new Date(),
  };
  let newId = id;
  if (id) await db.update(posts).set(values).where(eq(posts.id, id));
  else [{ id: newId }] = await db.insert(posts).values(values).returning({ id: posts.id });
  revalidatePath("/guides");
  revalidatePath("/admin/guides");
  redirect(`/admin/guides/${newId}?saved=1`);
}

export async function deletePost(form: FormData) {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, Number(form.get("id"))));
  redirect("/admin/guides");
}

// ---------- earnings ----------
export async function addEarning(form: FormData) {
  await requireAdmin();
  const amount = num(form, "amount");
  const date = str(form, "date");
  if (!amount || !date) throw new Error("Amount and date are required");
  await db.insert(earnings).values({
    companyId: Number(form.get("companyId")) || null,
    amount,
    referrals: Number(num(form, "referrals") ?? 1),
    date,
    note: str(form, "note"),
  });
  revalidatePath("/admin", "layout");
}

export async function deleteEarning(form: FormData) {
  await requireAdmin();
  await db.delete(earnings).where(eq(earnings.id, Number(form.get("id"))));
  revalidatePath("/admin/earnings");
}

// ---------- subscribers ----------
export async function deleteSubscriber(form: FormData) {
  await requireAdmin();
  await db.delete(subscribers).where(and(eq(subscribers.id, Number(form.get("id")))));
  revalidatePath("/admin/subscribers");
}

// ---------- settings ----------
export async function updateSettings(form: FormData) {
  await requireAdmin();
  const s: Partial<SiteSettings> = {
    heroTitle: str(form, "heroTitle") ?? undefined,
    heroSubtitle: str(form, "heroSubtitle") ?? undefined,
    announcement: str(form, "announcement") ?? "",
    announcementUrl: str(form, "announcementUrl") ?? "",
    disclosureShort: str(form, "disclosureShort") ?? undefined,
    footerNote: str(form, "footerNote") ?? undefined,
    contactEmail: str(form, "contactEmail") ?? "",
    whatsappUrl: str(form, "whatsappUrl") ?? "",
    telegramUrl: str(form, "telegramUrl") ?? "",
    showAds: bool(form, "showAds"),
  };
  await saveSettings(s);
  expireTags("settings");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function toggleCompanyPublished(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const c = await db.query.companies.findFirst({ where: eq(companies.id, id) });
  if (!c) return;
  await db.update(companies).set({ published: !c.published, updatedAt: new Date() }).where(eq(companies.id, id));
  expireTags("companies", "jobs");
  revalidatePath("/admin/companies");
}
