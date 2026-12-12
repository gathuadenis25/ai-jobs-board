import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";

export type SiteSettings = {
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  announcementUrl: string;
  disclosureShort: string;
  footerNote: string;
  contactEmail: string;
  whatsappUrl: string;
  telegramUrl: string;
  showAds: boolean;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  heroTitle: "Get paid to train the world's best AI",
  heroSubtitle:
    "Open, remote AI training roles for coders, writers, scientists, doctors, lawyers and language experts. Checked every hour, from the platforms that actually pay.",
  announcement: "",
  announcementUrl: "",
  disclosureShort:
    "Some apply links are referral links. If you're hired through one, we may earn a bonus from the platform at no cost to you.",
  footerNote: "We're an independent job board, not affiliated with or endorsed by the companies listed.",
  contactEmail: "",
  whatsappUrl: "",
  telegramUrl: "",
  showAds: false,
};

export async function getSettings(): Promise<SiteSettings> {
  try {
    const row = await db.query.settings.findFirst({ where: eq(settings.key, "site") });
    return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<SiteSettings>) ?? {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(value: Partial<SiteSettings>) {
  const current = await getSettings();
  const merged = { ...current, ...value };
  await db
    .insert(settings)
    .values({ key: "site", value: merged })
    .onConflictDoUpdate({ target: settings.key, set: { value: merged, updatedAt: new Date() } });
  return merged;
}
