"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

function visitorId() {
  const m = document.cookie.match(/(?:^|; )vid=([^;]+)/);
  if (m) return m[1];
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  document.cookie = `vid=${id}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  return id;
}

/** Sends a lightweight page-view beacon to our own analytics endpoint. */
export function Tracker() {
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const body = JSON.stringify({
      path: pathname,
      referrer: document.referrer || null,
      utm: params.get("utm_source") || params.get("ref") || null,
      vid: visitorId(),
    });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
  }, [pathname, params]);
  return null;
}
