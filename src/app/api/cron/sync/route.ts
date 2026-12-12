import { authorizedCron } from "@/lib/cron";
import { syncAll } from "@/lib/sync";
import { expireTags } from "@/lib/cached";

export const maxDuration = 300;

export async function GET(req: Request) {
  if (!authorizedCron(req)) return new Response("Unauthorized", { status: 401 });
  const result = await syncAll();
  expireTags("jobs", "companies");
  return Response.json(result);
}
