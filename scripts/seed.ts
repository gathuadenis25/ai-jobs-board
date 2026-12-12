/**
 * Seeds companies (with referral program notes) and starter guides.
 *   npm run db:seed            -> companies + guides (safe to re-run; existing rows are left alone)
 *   npm run db:seed -- --demo  -> also adds sample jobs (source "demo") so you can preview the site.
 *                                  Delete them from Admin → Jobs → "Delete demo jobs".
 */
import "dotenv/config";
import { db } from "../src/db";
import { companies, jobs, posts } from "../src/db/schema";
import { and, eq } from "drizzle-orm";
import { REAL_JOBS } from "./real-jobs";
import { MORE_COMPANIES } from "./more-companies";
import { slugify } from "../src/lib/utils";

const CHECKED = "2026-12-12";

const COMPANIES: Partial<typeof companies.$inferInsert>[] = [
  {
    name: "Mercor",
    website: "https://mercor.com",
    tagline: "AI-run hiring platform that places experts on paid AI lab projects.",
    categories: ["coding", "medicine", "law", "finance", "science", "math"],
    description:
      "## What Mercor does\n\nMercor matches professionals with AI labs that need expert feedback on their models. You apply to a listing, take a short AI-led interview, and if you're selected you're placed on a paid contract.\n\n## Who it suits\n\nExperienced professionals: software engineers, doctors, lawyers, bankers, consultants and researchers.\n\n## Before you apply\n\n- Have an up-to-date CV or LinkedIn profile ready.\n- Do the AI interview somewhere quiet and answer in your own words.",
    referralBonusNote: "20% of the referral's earnings, capped at 4× their hourly rate. Max 100 link uses per 30 days.",
    referralTermsUrl: "https://talent.docs.mercor.com/policies/referrals",
    referralTermsNotes: "Public posting allowed. Don't impersonate Mercor or claim to be a Mercor recruiter. No spam.",
    referralUrlTemplate: "{job_url}?referralCode={code}",
    sortOrder: 10,
  },
  {
    name: "micro1",
    website: "https://micro1.ai",
    tagline: "Recruits vetted experts for AI training and data projects through an AI interviewer.",
    categories: ["coding", "science", "medicine", "languages", "generalist"],
    description:
      "## What micro1 does\n\nmicro1 recruits experts for AI training work and engineering roles, using an AI interviewer called Zara to screen applicants.\n\n## Before you apply\n\n- Prepare to talk through your real experience in a recorded interview.\n- Roles list required skills clearly. Apply only where you meet them.",
    referralBonusNote: "Up to $3,000 per expert once they complete 10 hours. 7.5% on company referrals. +20% on sub-affiliates' payouts.",
    referralTermsUrl: "https://www.micro1.ai/legal/referral-terms",
    referralTermsNotes: "No promising jobs/pay/placement. Don't present yourself as micro1's agent. No bots or fake referrals. Get consent.",
    referralFallbackUrl: "",
    sortOrder: 20,
  },
  {
    name: "AfterQuery",
    website: "https://afterquery.com",
    tagline: "Expert data company building hard evaluation and training datasets for AI labs.",
    categories: ["coding", "math", "science", "finance", "law", "medicine"],
    description:
      "## What AfterQuery does\n\nAfterQuery Experts hires domain specialists to write and review difficult problems used to train and test frontier AI models. Many projects favour advanced degrees and real industry experience.",
    referralBonusNote: "20% of the referral's project pay, capped at $500 per person. Paid weekly (Fridays). New program since 24 Nov 2026.",
    referralTermsUrl: "https://docs.afterquery.com/articles/payments-taxes/referral-program",
    referralTermsNotes: "Referrer must have finished onboarding. Old ?ref= links stopped working on 24 Nov 2026. No self-referrals.",
    sortOrder: 30,
  },
  {
    name: "Outlier",
    website: "https://outlier.ai",
    tagline: "Large AI training platform with generalist and expert projects across many fields and languages.",
    categories: ["generalist", "coding", "math", "science", "languages", "writing"],
    description:
      "## What Outlier does\n\nOutlier offers flexible AI training projects: writing and rating model responses, coding tasks, STEM problems and language work. You sign up, pass skills assessments, and get matched to projects.\n\n## Before you apply\n\n- Assessments are strict. Read every instruction.\n- Project availability changes often, so expect quiet periods.",
    referralBonusNote: "Amount shown in your Outlier dashboard. Paid after the referral hits task or pay milestones.",
    referralTermsUrl: "https://outlier.ai/blog/why-referring-talented-contributors-to-outlier-benefits-everyone",
    referralTermsNotes: "Must be an active contributor to get a link.",
    sourceType: "greenhouse",
    sourceToken: "outlier",
    syncEnabled: true,
    sortOrder: 40,
  },
  {
    name: "Alignerr",
    website: "https://alignerr.com",
    tagline: "AI training community run by Labelbox, with expert and generalist labeling projects.",
    categories: ["coding", "math", "science", "languages", "generalist"],
    description:
      "## What Alignerr does\n\nAlignerr connects experts with AI labeling and evaluation projects. You complete onboarding and assessments, then join projects that match your skills.",
    referralBonusNote: "Country-specific amount, paid at two milestones: onboarding complete, then 10 hours of labeling.",
    referralTermsUrl: "https://intercom.help/alignerr/en/articles/12545755-alignerr-referral-program",
    referralTermsNotes: "Must finish own onboarding first. Fake marketing = account termination.",
    sourceType: "greenhouse",
    sourceToken: "alignerr",
    syncEnabled: true,
    sortOrder: 50,
  },
  {
    name: "Handshake AI",
    website: "https://joinhandshake.com/ai",
    tagline: "AI Fellowship program from the Handshake careers network for students and graduates.",
    categories: ["science", "math", "coding", "medicine", "law", "finance"],
    description:
      "## What Handshake AI does\n\nHandshake AI's Fellowship pays students, graduates and PhDs to help train AI models in their field of study.",
    referralBonusNote: "10% of the referral's hourly rate, up to 40× that rate, after 10 paid hours within 6 months.",
    referralTermsUrl: "https://support.joinhandshake.com/hc/en-us/articles/34271833422871-Handshake-AI-Fellowship-Referral-Program-Terms-of-Service",
    referralTermsNotes: "Referrer must keep an active account.",
    sortOrder: 60,
  },
  {
    name: "DataAnnotation",
    website: "https://dataannotation.tech",
    tagline: "Remote AI training work in writing, coding and specialist fields, paid hourly.",
    categories: ["generalist", "coding", "writing", "science"],
    description: "## What DataAnnotation does\n\nDataAnnotation offers remote AI training tasks after an initial skills assessment. Work is flexible and you choose your hours.",
    referralBonusNote: "No public referral program found (Dec 2026).",
    sortOrder: 70,
  },
  {
    name: "Turing",
    website: "https://turing.com",
    tagline: "Matches engineers and domain experts with AI labs for model training and evaluation work.",
    categories: ["coding", "math", "science"],
    description: "## What Turing does\n\nTuring vets engineers and experts and places them on AI model training and evaluation projects with large AI labs.",
    referralBonusNote: "Amount not published; check your Turing account.",
    referralTermsUrl: "https://help.turing.com/collections/5556614153-referral_program",
    sortOrder: 80,
  },
  {
    name: "Mindrift",
    website: "https://mindrift.ai",
    tagline: "Freelance AI training projects for writers, editors and domain experts.",
    categories: ["writing", "languages", "science", "generalist"],
    description: "## What Mindrift does\n\nMindrift offers freelance projects creating and checking data used to train AI, for writers, editors and subject experts.",
    sortOrder: 90,
  },
  {
    name: "Invisible Technologies",
    website: "https://invisibletech.ai",
    tagline: "AI training operations company hiring expert contractors for model training.",
    categories: ["coding", "math", "science", "writing", "finance"],
    description: "## What Invisible does\n\nInvisible Technologies hires contractors with specialist knowledge to train and evaluate AI models for major AI labs.",
    sortOrder: 100,
  },
  {
    name: "Prolific",
    website: "https://prolific.com",
    tagline: "Paid research studies and AI evaluation tasks for participants and domain experts.",
    categories: ["generalist", "data-labeling"],
    description: "## What Prolific does\n\nProlific connects researchers and AI teams with participants for paid studies, surveys and AI evaluation tasks.",
    sortOrder: 110,
  },
  {
    name: "OneForma",
    website: "https://oneforma.com",
    tagline: "Language and data projects: transcription, translation, annotation and evaluation.",
    categories: ["languages", "audio-video", "data-labeling"],
    description: "## What OneForma does\n\nOneForma runs language data projects such as transcription, translation, search evaluation and annotation in many languages.",
    sortOrder: 120,
  },
];

const GUIDES = [
  {
    title: "How to pass AI training screening tests: a practical guide",
    category: "Screening tips",
    excerpt: "Most applicants fail the first assessment for avoidable reasons. Here's how to prepare, what to expect, and the mistakes that get people rejected.",
    body: `Most AI training platforms screen applicants with a skills assessment before giving them paid work. The tests aren't designed to trick you, but they are strict, and many can only be taken once.

## Before you start

- **Block out quiet, uninterrupted time.** Assessments often take 30 to 90 minutes. Don't start one on your phone between other tasks.
- **Read the instructions twice.** Most failures come from missing a rule, not from a lack of knowledge.
- **Check your setup.** A stable connection and a laptop or desktop make a difference.

## During the test

1. Follow the exact format asked for. If the task says "rate from 1 to 7 and justify in two sentences", do exactly that.
2. Be specific in your explanations. "Response B is better because it gives the correct dosage and cites the guideline" beats "B is better".
3. Check facts rather than guessing. Reviewers look for careful, accurate reasoning.
4. Write in your own words. **Never paste answers from an AI tool.** Platforms detect it, and it gets accounts banned permanently.

## After the test

- Results can take days or weeks. Keep applying to other platforms in the meantime.
- If you're accepted, read the project guidelines fully before your first task. Your early quality scores decide how much work you're offered.

## Common reasons people fail

| Mistake | Fix |
| --- | --- |
| Rushing | Treat it like an exam, not a form |
| Vague justifications | Point to the exact sentence that's right or wrong |
| Ignoring the rubric | Keep the instructions open in another tab |
| Using AI to answer | Don't. It's detected and bans are permanent |

Ready to try? [Browse open roles](/jobs) or take the [job match quiz](/tools/job-match) to find roles that fit your background.`,
  },
  {
    title: "What is AI training work, and how much does it pay?",
    category: "Guides",
    excerpt: "A plain-English explanation of AI training jobs, who gets hired, typical pay ranges, and how to tell real platforms from scams.",
    body: `AI companies need people to teach their models what good answers look like. That work, called AI training, data annotation or RLHF (reinforcement learning from human feedback), is now a large source of remote, flexible income.

## What the work looks like

- **Rating and comparing answers:** reading two AI responses and explaining which is better and why.
- **Writing examples:** creating questions and ideal answers in your field.
- **Expert review:** checking code, maths, medical or legal reasoning for mistakes.
- **Language work:** checking that AI writes naturally and accurately in your language.

## Who gets hired

Platforms want careful thinkers with strong writing. Specialist knowledge pays more: software engineers, doctors, nurses, lawyers, accountants, scientists, maths graduates and native speakers of in-demand languages.

## How much it pays

Pay varies by platform, project and expertise. General roles typically pay less than specialist ones, and expert roles for professionals and PhDs pay the most. Each listing on this site shows the pay the platform advertises, and you can compare platforms on our [platforms page](/companies) or estimate earnings with the [pay calculator](/tools/pay-calculator).

## Spotting scams

- Real platforms **never** charge you to apply, train or start work.
- Be wary of anyone contacting you on WhatsApp or Telegram offering "guaranteed" AI jobs.
- Apply only through the platform's official website.`,
  },
  {
    title: "Getting paid for remote AI work from Africa and Asia",
    category: "Payouts",
    excerpt: "How payouts usually work for non-US contractors, which tax form you'll see, and what to check before you start.",
    body: `Many AI training platforms hire worldwide, but getting paid smoothly takes a little preparation.

## Check payout options first

Platforms commonly pay through PayPal, Payoneer, Wise, Stripe or direct bank transfer. Before you start, check which ones the platform supports **and** which work in your country. Some PayPal accounts, for example, can send but not receive in certain countries.

## The W-8BEN form

US-based platforms usually ask non-US contractors to complete a W-8BEN form. It confirms you're not a US taxpayer. You'll normally still owe tax in your own country, so keep records of what you earn.

## Tips

- Use your real legal name everywhere. It must match your ID and payout account.
- Never use a VPN to appear in another country. Platforms check, and it gets accounts closed.
- Keep a simple spreadsheet of hours, projects and payments.

Find roles open in your country on our country pages, such as [Kenya](/remote-ai-jobs/kenya), [Nigeria](/remote-ai-jobs/nigeria), [India](/remote-ai-jobs/india) and [the Philippines](/remote-ai-jobs/philippines).`,
  },
];

const DEMO = [
  ["Mercor", "Software Engineer – AI Code Reviewer (Python)", "coding", 70, 110],
  ["Mercor", "Medical Doctor – AI Clinical Reasoning Expert", "medicine", 90, 150],
  ["micro1", "Mathematics Expert (PhD) – AI Training", "math", 50, 90],
  ["micro1", "Spanish Language Specialist – AI Evaluation", "languages", 25, 40],
  ["AfterQuery", "Finance Expert – Investment Banking Problems", "finance", 60, 120],
  ["AfterQuery", "Physics PhD – Frontier Model Evaluation", "science", 60, 100],
  ["Outlier", "AI Trainer – Generalist (English)", "generalist", 15, 25],
  ["Outlier", "Chemistry Expert – AI Training", "science", 30, 50],
  ["Alignerr", "Registered Nurse – Medical AI Rater", "medicine", 35, 60],
  ["Alignerr", "Swahili Writer – AI Training", "languages", 15, 25],
  ["Handshake AI", "Law Graduate – AI Legal Reasoning Fellow", "law", 40, 75],
  ["Turing", "JavaScript / TypeScript Engineer – LLM Evaluation", "coding", 40, 80],
  ["Mindrift", "Editor – AI Writing Quality", "writing", 20, 35],
  ["OneForma", "Arabic Audio Transcriber", "audio-video", 10, 18],
] as const;

async function main() {
  const demo = process.argv.includes("--demo");
  for (const c of COMPANIES) {
    const slug = slugify(c.name!);
    const exists = await db.query.companies.findFirst({ where: eq(companies.slug, slug) });
    if (exists) continue;
    await db.insert(companies).values({ ...(c as typeof companies.$inferInsert), slug, termsCheckedAt: c.referralTermsUrl ? CHECKED : null });
    console.log("company", c.name);
  }
  for (const [i, m] of MORE_COMPANIES.entries()) {
    const slug = slugify(m.name);
    if (await db.query.companies.findFirst({ where: eq(companies.slug, slug) })) continue;
    await db.insert(companies).values({
      slug,
      name: m.name,
      website: m.website ?? null,
      tagline: m.tagline,
      categories: m.categories,
      published: m.published,
      sourceType: m.sourceType ?? "manual",
      sourceToken: m.sourceToken ?? null,
      sourceConfig: m.sourceType ? { remoteOnly: "true" } : null,
      syncEnabled: Boolean(m.sourceType),
      sortOrder: 200 + i,
    });
    console.log("company", m.name, m.published ? "" : "(hidden)");
  }
  for (const g of GUIDES) {
    const slug = slugify(g.title);
    if (await db.query.posts.findFirst({ where: eq(posts.slug, slug) })) continue;
    await db.insert(posts).values({ ...g, slug, published: true, publishedAt: new Date() });
    console.log("guide", g.title);
  }
  {
    const all = await db.query.companies.findMany();
    let added = 0;
    for (const [i, j] of REAL_JOBS.entries()) {
      const c = all.find((x) => x.name === j.company);
      if (!c) continue;
      const exists = await db.query.jobs.findFirst({ where: and(eq(jobs.companyId, c.id), eq(jobs.externalId, j.externalId)) });
      if (exists) continue;
      await db.insert(jobs).values({
        slug: `${slugify(`${j.title} ${j.company}`)}-${slugify(j.externalId).slice(-6)}`,
        companyId: c.id,
        externalId: j.externalId,
        title: j.title,
        category: j.category,
        summary: j.summary,
        description: j.summary,
        applyUrl: j.url,
        payMin: j.payMin != null ? String(j.payMin) : null,
        payMax: j.payMax != null ? String(j.payMax) : null,
        payUnit: j.payUnit ?? "hour",
        countries: j.countries ?? [],
        postedAt: new Date(Date.now() - i * 1000 * 60 * 47),
        featured: Boolean(j.featured),
        // Jobs from platforms that sync are owned by the sync, so closed ones expire automatically.
        source: c.syncEnabled && c.sourceType !== "manual" ? "sync" : "manual",
        lastSeenAt: new Date(),
      });
      added++;
    }
    console.log(`${added} real jobs added`);
  }
  if (demo) {
    const all = await db.query.companies.findMany();
    let i = 0;
    for (const [company, title, category, min, max] of DEMO) {
      const c = all.find((x) => x.name === company);
      if (!c) continue;
      const slug = `${slugify(`${title} ${company}`)}-demo`;
      if (await db.query.jobs.findFirst({ where: eq(jobs.slug, slug) })) continue;
      await db.insert(jobs).values({
        slug,
        companyId: c.id,
        externalId: `demo-${i}`,
        title,
        category,
        summary: `Sample listing for previewing the site. Remote, contract work reviewing and improving AI model output in ${category}.`,
        description: `This is a demo job created by the seed script so you can preview the design.\n\nResponsibilities\n• Review and rate AI-generated responses\n• Write high-quality examples in your field\n• Explain your reasoning clearly\n\nRequirements\n• Proven experience in the field\n• Excellent written English\n• Reliable internet connection`,
        applyUrl: c.website,
        payMin: String(min),
        payMax: String(max),
        countries: i % 4 === 0 ? ["US", "CA", "GB"] : [],
        postedAt: new Date(Date.now() - i * 1000 * 60 * 60 * 9),
        featured: i < 2,
        source: "demo",
      });
      i++;
    }
    console.log(`demo jobs added`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
