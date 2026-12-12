"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { CATEGORIES } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SubscribeForm({
  dark = false,
  withCategories = false,
  defaultCategories = [],
  source = "site",
}: {
  dark?: boolean;
  withCategories?: boolean;
  defaultCategories?: string[];
  source?: string;
}) {
  const [email, setEmail] = useState("");
  const [cats, setCats] = useState<string[]>(defaultCategories);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, categories: cats, source }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setState("done");
      setMsg(data.message ?? "You're subscribed.");
    } else {
      setState("error");
      setMsg(data.error ?? "Something went wrong. Please try again.");
    }
  }

  if (state === "done")
    return (
      <div className={cn("flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium", dark ? "bg-white/10 text-white" : "bg-mint-50 text-mint-700")}>
        <CheckCircle2 className="size-5" /> {msg}
      </div>
    );

  return (
    <form onSubmit={submit} className="w-full">
      {withCategories && (
        <div className="mb-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const on = cats.includes(c.slug);
            return (
              <button
                type="button"
                key={c.slug}
                onClick={() => setCats((v) => (on ? v.filter((x) => x !== c.slug) : [...v, c.slug]))}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition",
                  on ? "border-brand-500 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-brand-300",
                )}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          aria-label="Email address"
          className={cn(
            "h-12 flex-1 rounded-xl px-4 text-sm outline-none ring-1 transition focus:ring-2",
            dark ? "bg-white/10 text-white ring-white/20 placeholder:text-white/50 focus:ring-mint-400" : "bg-white ring-slate-200 focus:ring-brand-500",
          )}
        />
        <button
          disabled={state === "loading"}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-mint-500 px-6 text-sm font-semibold text-white transition hover:bg-mint-600 disabled:opacity-60"
        >
          {state === "loading" && <Loader2 className="size-4 animate-spin" />}
          Get free job alerts
        </button>
      </div>
      {state === "error" && <p className="mt-2 text-sm text-rose-500">{msg}</p>}
      <p className={cn("mt-2 text-xs", dark ? "text-white/50" : "text-slate-500")}>Weekly email with new roles. No spam, unsubscribe in one click.</p>
    </form>
  );
}
