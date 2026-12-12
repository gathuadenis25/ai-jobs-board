"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, FileText, Loader2, Paperclip, Sparkles, X } from "lucide-react";
import { marked } from "marked";
import { CompanyLogo } from "./company-logo";
import { cn } from "@/lib/utils";

type Card = { id: number; slug: string; title: string; company: string; logoUrl: string | null; pay: string | null };
type Msg = { role: "user" | "assistant"; content: string; jobs?: Card[] };

const STARTERS = [
  "I'm a software engineer. Which roles pay the most?",
  "I'm a nurse in Kenya. What can I apply for?",
  "I speak Spanish and English. Any language roles?",
  "How do I pass the screening test on these platforms?",
];

function escapeHtml(s: string) {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
}

export function AssistantChat({ enabled }: { enabled: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cv, setCv] = useState<{ name: string; base64?: string; text?: string } | null>(null);
  const [cvSent, setCvSent] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [msgs, loading]);

  async function onFile(f: File) {
    setError("");
    if (f.size > 5 * 1024 * 1024) return setError("Please upload a file under 5 MB.");
    if (f.type === "application/pdf") {
      const buf = await f.arrayBuffer();
      let bin = "";
      const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      setCv({ name: f.name, base64: btoa(bin) });
    } else if (f.type.startsWith("text/") || f.name.endsWith(".md") || f.name.endsWith(".txt")) {
      setCv({ name: f.name, text: (await f.text()).slice(0, 20000) });
    } else setError("Please upload your CV as a PDF or .txt file.");
    setCvSent(false);
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    setError("");
    const next = [...msgs, { role: "user" as const, content }];
    setMsgs(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: next.map(({ role, content }) => ({ role, content })),
          ...(cv && !cvSent ? (cv.base64 ? { cvPdfBase64: cv.base64 } : { cvText: cv.text }) : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      if (cv) setCvSent(true);
      setMsgs((m) => [...m, { role: "assistant", content: data.reply, jobs: data.jobs }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setMsgs(msgs);
      setInput(content);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[560px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lift">
      <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8">
        {msgs.length === 0 && (
          <div className="mx-auto max-w-xl py-8 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-mint-400 text-white shadow-lg shadow-brand-500/30">
              <Sparkles className="size-7" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-ink-900">How can I help you get hired?</h2>
            <p className="mt-2 text-slate-600">Tell me about your background, or attach your CV. I’ll find open roles that fit and help you prepare.</p>
            {!enabled && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">The assistant is being set up and will be available soon.</p>}
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {STARTERS.map((s) => (
                <button key={s} onClick={() => send(s)} disabled={!enabled} className="rounded-xl border border-slate-200 p-3 text-left text-sm text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-50">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[88%]", m.role === "user" ? "" : "w-full")}>
              <div
                className={cn(
                  "rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
                  m.role === "user" ? "rounded-br-sm bg-brand-600 text-white" : "prose-content rounded-bl-sm bg-slate-50 text-slate-800 [&_p:last-child]:mb-0",
                )}
                {...(m.role === "assistant"
                  ? { dangerouslySetInnerHTML: { __html: marked.parse(escapeHtml(m.content), { async: false }) as string } }
                  : { children: m.content })}
              />
              {m.jobs && m.jobs.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {m.jobs.map((j) => (
                    <Link key={j.id} href={`/jobs/${j.slug}`} target="_blank" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-brand-300 hover:shadow-card">
                      <CompanyLogo name={j.company} logoUrl={j.logoUrl} size={34} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink-900">{j.title}</span>
                        <span className="text-xs text-slate-500">
                          {j.company}
                          {j.pay && <span className="ml-1.5 font-semibold text-mint-600">{j.pay}</span>}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="size-4 animate-spin" /> Searching open roles…
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="border-t border-slate-200 bg-slate-50/60 p-3 sm:p-4">
        {error && <p className="mb-2 text-sm text-rose-600">{error}</p>}
        {cv && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200">
            <FileText className="size-4 text-brand-600" /> {cv.name} {cvSent && <span className="text-xs text-slate-400">(shared)</span>}
            <button onClick={() => (setCv(null), setCvSent(false))} aria-label="Remove CV">
              <X className="size-4 text-slate-400 hover:text-slate-700" />
            </button>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <input ref={fileRef} type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={!enabled} className="flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-white hover:text-brand-600" aria-label="Attach CV" title="Attach your CV (PDF)">
            <Paperclip className="size-5" />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            disabled={!enabled}
            placeholder={enabled ? "Describe your background or ask a question…" : "Coming soon"}
            className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[15px] outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
          />
          <button disabled={!enabled || loading || !input.trim()} className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-40" aria-label="Send">
            <ArrowUp className="size-5" />
          </button>
        </form>
        <p className="mt-2 px-1 text-xs text-slate-400">The assistant can make mistakes. It won’t write fake experience or help with tests. Your CV isn’t stored.</p>
      </div>
    </div>
  );
}
