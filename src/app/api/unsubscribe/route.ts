import { unsubscribeByToken } from "@/lib/subscribers";

// Handles both one-click unsubscribe from mail clients (RFC 8058) and the button on /unsubscribe.
export async function POST(req: Request) {
  const url = new URL(req.url);
  const t = url.searchParams.get("t");
  const ok = t ? await unsubscribeByToken(t) : false;
  if ((req.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded") && !url.searchParams.has("oneclick")) {
    return Response.redirect(new URL(`/unsubscribe?done=${ok ? 1 : 0}`, url), 303);
  }
  return new Response(null, { status: 200 });
}
