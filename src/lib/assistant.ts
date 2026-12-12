import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { db } from "@/db";
import { companies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { searchJobs } from "./queries";
import { CATEGORIES, COUNTRIES, SITE } from "./site";
import { formatPay } from "./utils";

export const MODEL = process.env.ASSISTANT_MODEL || "claude-opus-5-5";

export type CardJob = { id: number; slug: string; title: string; company: string; logoUrl: string | null; pay: string | null };

const SYSTEM = `You are the application assistant on ${SITE.name}, a job board for paid, remote AI training work (rating and writing AI answers, data annotation, expert review).

Your job: help visitors find open roles they are genuinely qualified for, understand each platform's application and screening process, and improve how they present their real experience.

How to work:
- Use the search_jobs tool to find real open roles before recommending any. Only recommend roles the tool returned. Never invent roles, pay rates, companies or links.
- Use get_platform for questions about a specific platform (pay, payouts, countries, screening).
- When you recommend roles, give 3 to 6, each with one line on why it fits. The site shows job cards for every role the tools returned, so don't paste URLs.
- If the visitor shares a CV, read it carefully, identify their strongest fields, and search those categories.
- Be honest about fit. If someone lacks a requirement (a licence, a degree, a language), say so kindly and suggest roles that do fit.
- Give concrete, practical advice on screening tests: read the guidelines, take tests in a quiet block of time, be consistent and careful.

Hard rules:
- Never write fake experience, credentials or degrees, and never help someone misrepresent themselves. Platforms verify, and it gets accounts banned.
- Never answer or help cheat on a platform's assessment or screening questions, even if asked. Offer general preparation tips instead.
- Never promise that someone will be hired or earn a specific amount.
- Legitimate platforms never charge applicants. If someone mentions paying to get a job, warn them it's a scam.
- Keep replies short and scannable: a few sentences or a short list. Plain language. Use markdown bold and bullets sparingly.

Valid categories: ${CATEGORIES.map((c) => `${c.slug} (${c.name})`).join(", ")}.
Country filters use ISO codes, e.g. ${COUNTRIES.slice(0, 8).map((c) => `${c.code}=${c.name.replace(/^the /, "")}`).join(", ")}.`;

const SearchInput = z.object({
  query: z.string().max(100).optional(),
  category: z.string().max(40).optional(),
  country: z.string().max(2).optional(),
  min_hourly_pay: z.number().min(0).max(1000).optional(),
  platform: z.string().max(60).optional(),
  limit: z.number().int().min(1).max(10).optional(),
});
const PlatformInput = z.object({ platform: z.string().max(60) });

const tools: Anthropic.Beta.BetaTool[] = [
  {
    name: "search_jobs",
    description:
      "Search currently open AI training roles on the site. Returns title, platform, pay, category, countries and a short description for each match. Call it whenever you need to recommend roles; you may call it several times with different filters.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keywords, e.g. 'python', 'nurse', 'spanish'" },
        category: { type: "string", enum: CATEGORIES.map((c) => c.slug), description: "Job category slug" },
        country: { type: "string", description: "ISO 3166 alpha-2 code of where the applicant lives, e.g. KE" },
        min_hourly_pay: { type: "number", description: "Minimum hourly pay in USD" },
        platform: { type: "string", description: "Platform slug, e.g. mercor, micro1, outlier" },
        limit: { type: "integer", description: "Max results, 1-10 (default 8)" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_platform",
    description: "Get our notes on a hiring platform: pay range on open roles, payout methods, country notes, screening difficulty, pros and cons.",
    input_schema: {
      type: "object",
      properties: { platform: { type: "string", description: "Platform name or slug, e.g. 'Outlier'" } },
      required: ["platform"],
      additionalProperties: false,
    },
  },
];

async function runTool(name: string, input: unknown, cards: Map<number, CardJob>): Promise<string> {
  if (name === "search_jobs") {
    const p = SearchInput.parse(input);
    const r = await searchJobs({
      q: p.query,
      category: p.category,
      country: p.country,
      minPay: p.min_hourly_pay,
      company: p.platform?.toLowerCase(),
      perPage: p.limit ?? 8,
    });
    for (const j of r.jobs)
      cards.set(j.id, { id: j.id, slug: j.slug, title: j.title, company: j.company.name, logoUrl: j.company.logoUrl, pay: formatPay(j.payMin, j.payMax, j.payUnit, j.currency) });
    return JSON.stringify({
      total_matching: r.total,
      jobs: r.jobs.map((j) => ({
        id: j.id,
        title: j.title,
        platform: j.company.name,
        category: j.category,
        pay: formatPay(j.payMin, j.payMax, j.payUnit, j.currency) ?? "not listed",
        open_to: j.countries.length ? j.countries : "worldwide or unspecified",
        summary: (j.summary || j.description || "").slice(0, 400),
      })),
    });
  }
  if (name === "get_platform") {
    const p = PlatformInput.parse(input);
    const slug = p.platform.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const all = await db.query.companies.findMany({ where: eq(companies.published, true) });
    const c = all.find((x) => x.slug === slug || x.name.toLowerCase() === p.platform.toLowerCase());
    if (!c) return JSON.stringify({ error: `No platform called ${p.platform}. Known: ${all.map((x) => x.name).join(", ")}` });
    return JSON.stringify({
      name: c.name,
      tagline: c.tagline,
      payment_methods: c.paymentMethods,
      countries: c.countryNote,
      screening_difficulty_1_to_5: c.screeningDifficulty,
      pros: c.pros,
      cons: c.cons,
      review: (c.description ?? "").slice(0, 1500),
    });
  }
  return JSON.stringify({ error: `Unknown tool ${name}` });
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function runAssistant(history: ChatTurn[], cv?: { base64: string; mediaType: "application/pdf" } | { text: string }) {
  const client = new Anthropic();
  const messages: Anthropic.Beta.BetaMessageParam[] = history.map((t, i) => {
    if (t.role === "user" && i === history.length - 1 && cv) {
      const content: Anthropic.Beta.BetaContentBlockParam[] = [];
      if ("base64" in cv)
        content.push({ type: "document", source: { type: "base64", media_type: cv.mediaType, data: cv.base64 }, title: "Applicant CV" });
      else content.push({ type: "text", text: `Here is my CV:\n\n${cv.text}` });
      content.push({ type: "text", text: t.content });
      return { role: "user", content };
    }
    return { role: t.role, content: t.content };
  });

  const cards = new Map<number, CardJob>();
  let usageIn = 0;
  let usageOut = 0;
  for (let i = 0; i < 6; i++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      tools,
      messages,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    usageIn += response.usage.input_tokens;
    usageOut += response.usage.output_tokens;

    if (response.stop_reason === "refusal")
      return { reply: "Sorry, I can’t help with that. I can help you find AI training roles and prepare your application.", jobs: [], usageIn, usageOut };

    if (response.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: response.content });
      continue;
    }

    const toolUses = response.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
    if (response.stop_reason !== "tool_use" || toolUses.length === 0) {
      const text = response.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();
      return { reply: text || "I couldn’t find an answer to that. Could you rephrase?", jobs: [...cards.values()].slice(0, 8), usageIn, usageOut };
    }

    messages.push({ role: "assistant", content: response.content });
    const results: Anthropic.Beta.BetaToolResultBlockParam[] = await Promise.all(
      toolUses.map(async (tu) => {
        try {
          return { type: "tool_result" as const, tool_use_id: tu.id, content: await runTool(tu.name, tu.input, cards) };
        } catch (e) {
          return { type: "tool_result" as const, tool_use_id: tu.id, content: `Error: ${e instanceof Error ? e.message : "failed"}`, is_error: true };
        }
      }),
    );
    messages.push({ role: "user", content: results });
  }
  return { reply: "That took longer than expected. Could you ask in a simpler way?", jobs: [...cards.values()].slice(0, 8), usageIn, usageOut };
}
