import {
  pgTable,
  serial,
  bigserial,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  jsonb,
  date,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  website: text("website"),
  logoUrl: text("logo_url"),
  tagline: text("tagline"),
  description: text("description"), // markdown, our own review
  categories: text("categories").array().notNull().default([]),
  countryNote: text("country_note"), // e.g. "Worldwide, some projects US-only"
  paymentMethods: text("payment_methods"),
  screeningDifficulty: integer("screening_difficulty"), // 1 (easy) - 5 (hard)
  rating: numeric("rating", { precision: 2, scale: 1 }),
  pros: text("pros").array().notNull().default([]),
  cons: text("cons").array().notNull().default([]),
  // Referral settings
  referralActive: boolean("referral_active").notNull().default(false),
  referralUrlTemplate: text("referral_url_template"), // e.g. {job_url}?referralCode={code}
  referralCode: text("referral_code"),
  referralFallbackUrl: text("referral_fallback_url"), // general signup link with referral
  referralBonusNote: text("referral_bonus_note"), // internal: what we earn
  referralTermsUrl: text("referral_terms_url"),
  referralTermsNotes: text("referral_terms_notes"), // internal: rules to respect
  termsCheckedAt: date("terms_checked_at"),
  // Job source settings
  sourceType: text("source_type").notNull().default("manual"), // greenhouse | lever | ashby | html | manual
  sourceToken: text("source_token"),
  sourceUrl: text("source_url"),
  sourceConfig: jsonb("source_config").$type<Record<string, string>>(),
  syncEnabled: boolean("sync_enabled").notNull().default(false),
  lastSyncAt: timestamp("last_sync_at", { withTimezone: true }),
  lastSyncStatus: text("last_sync_status"),
  lastSyncCount: integer("last_sync_count"),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(100),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const jobs = pgTable(
  "jobs",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    companyId: integer("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    externalId: text("external_id"),
    title: text("title").notNull(),
    category: text("category").notNull().default("generalist"),
    summary: text("summary"), // our own short summary
    description: text("description"), // plain text / markdown
    location: text("location"),
    remote: boolean("remote").notNull().default(true),
    countries: text("countries").array().notNull().default([]), // ISO alpha-2; empty = worldwide
    languages: text("languages").array().notNull().default([]),
    employmentType: text("employment_type").notNull().default("CONTRACTOR"),
    payMin: numeric("pay_min", { precision: 10, scale: 2 }),
    payMax: numeric("pay_max", { precision: 10, scale: 2 }),
    payUnit: text("pay_unit").notNull().default("hour"), // hour | year | task | month
    currency: text("currency").notNull().default("USD"),
    applyUrl: text("apply_url"),
    postedAt: timestamp("posted_at", { withTimezone: true }).notNull().defaultNow(),
    validThrough: timestamp("valid_through", { withTimezone: true }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    status: text("status").notNull().default("active"), // active | expired | hidden
    featured: boolean("featured").notNull().default(false),
    source: text("source").notNull().default("manual"), // sync | manual | demo
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("jobs_company_external_idx").on(t.companyId, t.externalId),
    index("jobs_status_posted_idx").on(t.status, t.postedAt),
    index("jobs_category_idx").on(t.category),
  ],
);

export const clicks = pgTable(
  "clicks",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    jobId: integer("job_id").references(() => jobs.id, { onDelete: "set null" }),
    companyId: integer("company_id").references(() => companies.id, { onDelete: "set null" }),
    fromPath: text("from_path"),
    source: text("source"),
    country: text("country"),
    device: text("device"),
    visitorId: text("visitor_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("clicks_created_idx").on(t.createdAt), index("clicks_company_idx").on(t.companyId)],
);

export const pageViews = pgTable(
  "page_views",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    path: text("path").notNull(),
    referrerHost: text("referrer_host"),
    source: text("source"),
    country: text("country"),
    device: text("device"),
    visitorId: text("visitor_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("pv_created_idx").on(t.createdAt), index("pv_path_idx").on(t.path)],
);

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  categories: text("categories").array().notNull().default([]),
  country: text("country"),
  minPay: integer("min_pay"),
  confirmed: boolean("confirmed").notNull().default(false),
  token: text("token").notNull(),
  source: text("source"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSentAt: timestamp("last_sent_at", { withTimezone: true }),
  unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  body: text("body").notNull().default(""),
  category: text("category").notNull().default("Guides"),
  coverUrl: text("cover_url"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "set null" }),
  published: boolean("published").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const earnings = pgTable("earnings", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "set null" }),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("USD"),
  referrals: integer("referrals").notNull().default(1),
  date: date("date").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const syncRuns = pgTable("sync_runs", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "cascade" }),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  status: text("status").notNull().default("running"),
  found: integer("found").notNull().default(0),
  created: integer("created").notNull().default(0),
  updated: integer("updated").notNull().default(0),
  expired: integer("expired").notNull().default(0),
  error: text("error"),
});

export const assistantChats = pgTable("assistant_chats", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  visitorId: text("visitor_id"),
  ipHash: text("ip_hash"),
  question: text("question"),
  tokensIn: integer("tokens_in"),
  tokensOut: integer("tokens_out"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Company = typeof companies.$inferSelect;
export type Job = typeof jobs.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Subscriber = typeof subscribers.$inferSelect;
