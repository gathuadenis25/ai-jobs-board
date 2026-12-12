import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

function client() {
  if (!globalForDb.pg) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Connect a Postgres database (Vercel → Storage → Neon).");
    globalForDb.pg = postgres(url, {
      max: process.env.NODE_ENV === "production" ? 5 : 10,
      prepare: false, // works with PgBouncer / Neon / Supabase poolers
      idle_timeout: 20,
    });
  }
  return globalForDb.pg;
}

export const db = drizzle({ client: client(), schema });
export { schema };
