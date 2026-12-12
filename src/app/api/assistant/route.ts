import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { db } from "@/db";
import { assistantChats } from "@/db/schema";
import { and, eq, gt, sql } from "drizzle-orm";
import { runAssistant } from "@/lib/assistant";
import { requestMeta, sha256 } from "@/lib/request";

export const maxDuration = 60;

const DAILY_LIMIT = 40;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) }))
    .min(1)
    .max(24),
  cvText: z.string().max(20000).optional(),
  cvPdfBase64: z.string().max(7_000_000).optional(), // ~5 MB PDF
});

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY)
    return Response.json({ error: "The assistant isn't switched on yet. Please check back soon." }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Your message couldn't be read. Please try again." }, { status: 400 });
  const { messages, cvText, cvPdfBase64 } = parsed.data;
  if (messages.at(-1)?.role !== "user") return Response.json({ error: "Last message must be yours." }, { status: 400 });

  const meta = requestMeta(req);
  const ipHash = await sha256(meta.ip);
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(assistantChats)
    .where(and(eq(assistantChats.ipHash, ipHash), gt(assistantChats.createdAt, sql`now() - interval '24 hours'`)));
  if (n >= DAILY_LIMIT) return Response.json({ error: "You've reached today's message limit. Please come back tomorrow." }, { status: 429 });

  try {
    const cv = cvPdfBase64 ? { base64: cvPdfBase64, mediaType: "application/pdf" as const } : cvText ? { text: cvText } : undefined;
    const result = await runAssistant(messages, cv);
    await db.insert(assistantChats).values({
      visitorId: meta.vid,
      ipHash,
      question: messages.at(-1)!.content.slice(0, 500),
      tokensIn: result.usageIn,
      tokensOut: result.usageOut,
    });
    return Response.json({ reply: result.reply, jobs: result.jobs });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "The assistant is busy. Please try again in a minute." }, { status: 429 });
    if (e instanceof Anthropic.APIError) {
      console.error("assistant API error", e.status, e.message);
      return Response.json({ error: "The assistant had a problem. Please try again." }, { status: 502 });
    }
    console.error("assistant failed", e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
