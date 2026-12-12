# Expertly: AI training jobs board with referral links

A job board for remote AI-training work (Mercor, micro1, AfterQuery, Outlier, Alignerr and more). Every "Apply" button goes through your referral link, so accepted applicants earn you referral bonuses.

"Expertly" is a placeholder brand. Change the name, domain and tagline in `src/lib/site.ts` once you pick a domain.

![Home](docs/screenshots/home.png)

## What's inside

| Area | What it does |
| --- | --- |
| Public site | Home, job search with filters, job pages, platform reviews, categories, country pages (`/remote-ai-jobs/kenya`), guides, FAQ, legal pages |
| Referral links | Every apply click goes through `/go/<job>` or `/go/company/<slug>`, which logs the click and redirects to your referral URL |
| Admin (`/admin`) | Analytics dashboard, referral links editor, companies, jobs, job sync, guides (blog), earnings log, subscribers, site settings |
| Job sync | Pulls open roles from Greenhouse, Lever, Ashby or any careers page (JSON-LD or CSS selectors). Closed roles expire automatically |
| AI assistant (`/assistant`) | Claude helps visitors find roles that fit their CV and prepare applications. It searches your live listings |
| Growth tools | Weekly job-alert emails, a 60-second job-match quiz, a pay calculator |
| SEO | JobPosting and FAQ structured data, sitemap, robots, canonical URLs, Open Graph metadata, category and country landing pages |
| Ads | Optional Google AdSense, switched on in Site settings |

Stack: Next.js 16 (App Router), Tailwind CSS v4, Postgres with Drizzle ORM, Claude API (`@anthropic-ai/sdk`), Resend for email, Recharts for admin charts.

## Run it locally

```bash
npm install
cp .env.example .env        # then fill in the values
npm run db:migrate          # create tables
npm run db:seed             # add 12 platforms, 3 guides and the real starting roles
npm run db:seed -- --demo   # optional: add sample jobs so pages aren't empty
npm run dev
```

Open http://localhost:3000, and http://localhost:3000/admin with the `ADMIN_PASSWORD` you set.

## Environment variables

| Name | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string (Neon or Supabase work well) |
| `NEXT_PUBLIC_SITE_URL` | yes | e.g. `https://expertly.jobs`. Used in canonical URLs, sitemap and emails |
| `ADMIN_PASSWORD` | yes | Password for `/admin`. Use a long one |
| `AUTH_SECRET` | yes | Random string of 32+ characters, signs the admin session cookie |
| `CRON_SECRET` | yes | Random string. Protects `/api/cron/*` |
| `ANTHROPIC_API_KEY` | for the assistant | From console.anthropic.com. Without it the assistant page shows a "coming soon" note |
| `ASSISTANT_MODEL` | no | Defaults to `claude-opus-5-5` |
| `RESEND_API_KEY`, `EMAIL_FROM` | for alerts | Without them, sign-ups are saved and confirmed automatically but no emails are sent |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | no | Extra product analytics. The built-in admin analytics work without it |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | no | `ca-pub-…` when you start running ads |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | no | Verification codes from Google Search Console and Bing Webmaster Tools (the HTML-tag method) |

## Deploy (Vercel + Neon)

1. Import this repo at [vercel.com/new](https://vercel.com/new). Add `NEXT_PUBLIC_SITE_URL`, `ADMIN_PASSWORD`, `AUTH_SECRET` and `CRON_SECRET` (plus the optional keys) under Environment Variables.
2. In the Vercel project, open **Storage → Neon** and create a database connected to the project. This sets `DATABASE_URL`.
3. Deploy (or Redeploy). The `vercel-build` script creates the tables, loads the platforms, guides and real starting roles (`scripts/real-jobs.ts`), then builds the site. It's safe to run on every deploy because nothing is added twice.
4. Open `/admin`, go to **Job sync** and press **Sync all now** to pull live roles from the platforms that have a feed (Alignerr and Outlier to start with).
5. Add your domain in Vercel → Settings → Domains, update `NEXT_PUBLIC_SITE_URL`, and redeploy.
6. Submit `https://yourdomain/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

### Scheduled jobs

`vercel.json` runs the job sync daily and the email digest every Monday at 14:00 UTC (both work on Vercel's free Hobby plan).

For hourly syncing, either:
- On Vercel Pro, change the sync schedule in `vercel.json` to `0 * * * *`, or
- Use the included GitHub Action (`.github/workflows/cron.yml`): add repository secrets `SITE_URL` and `CRON_SECRET`, and a repository variable `ENABLE_GH_CRON` = `true`.

You can also press "Sync all now" in Admin → Job sync, or run `npm run sync` locally.

## Day-to-day admin

**Referral links (Admin → Referral links).** For each platform:
- *Referral code*: your code, inserted wherever `{code}` appears.
- *Job link template*: how a job URL becomes a referral URL. Tokens: `{job_url}`, `{job_url_encoded}`, `{external_id}`, `{code}`. Example: `{job_url}?referralCode={code}`.
- *General referral link*: your signup link. Used for "Join" buttons, and as the fallback when a job has no URL.
- *Use referral*: turn it off and visitors go straight to the job without your link.

Changes apply immediately to every job from that platform.

**Job sources (Admin → Companies → edit → Job source).** Every platform starts as "manual" because their public job feeds need checking before switching on sync. For each one, find where its careers page is hosted:
- `boards.greenhouse.io/<token>` → source Greenhouse, token `<token>`
- `jobs.lever.co/<token>` → Lever
- `jobs.ashbyhq.com/<token>` → Ashby
- Anything else → HTML, with the careers page URL. It reads JobPosting structured data, or CSS selectors you enter. It respects robots.txt.

Then tick "Sync enabled" and press "Sync now" to test. Platforms that only list roles inside their own app (for example Outlier or DataAnnotation) can stay manual. Add their roles by hand in Admin → Jobs, or link visitors to the general referral link.

**Publishing companies (Admin → Companies).** Click the green "Published" / amber "Hidden" badge to switch a company on or off. Hidden companies and their jobs disappear from the site, sitemap and search. Companies from your hiring list whose website we couldn't confirm, and big employers (Anthropic, OpenAI, Stripe, GitLab…), start hidden. The employers sync their remote roles only, so you can review them in Admin → Jobs before publishing.

**Country pages.** `/remote-ai-jobs/<country>` (43 countries) and `/remote-ai-jobs/<country>/<field>` list roles open to that country, best-paying first, with hreflang tags so Google shows the right page in each country. Add countries in `src/lib/site.ts`.

**Earnings (Admin → Earnings).** Log bonuses as they're paid. The dashboard then shows earnings per click for each platform, so you can see which programs to promote.

## Referral program rules

Read each platform's terms before promoting it (the seed data links to each program page). Common rules: no paid ads that bid on the platform's brand name, no misleading claims about pay, and disclose that links are referral links. The site already shows a disclosure in the footer and at `/disclosure`.

## Project layout

```
src/app/(site)       public pages
src/app/admin        admin panel and server actions
src/app/api          tracking, subscribe, assistant, cron endpoints
src/app/go           referral redirects with click logging
src/db/schema.ts     database tables
src/lib/sources      job feed adapters (greenhouse, lever, ashby, html)
src/lib/sync.ts      sync and expiry logic
src/lib/assistant.ts Claude assistant and its tools
scripts/seed.ts      starting data
```

## Screenshots

| Admin analytics | Referral links |
| --- | --- |
| ![Admin](docs/screenshots/admin.png) | ![Links](docs/screenshots/admin-links.png) |

| Jobs | Mobile |
| --- | --- |
| ![Jobs](docs/screenshots/jobs.png) | ![Mobile](docs/screenshots/mobile.png) |
