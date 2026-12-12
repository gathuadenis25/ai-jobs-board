// Runs before migrations on Vercel so a missing database gives a clear message.
if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
  console.error("\n✖ No database connected.\n  In Vercel open this project → Storage → Neon, create or connect a database,\n  make sure it is linked to Production, then press Redeploy.\n");
  process.exit(1);
}
console.log("✓ Database URL found");
