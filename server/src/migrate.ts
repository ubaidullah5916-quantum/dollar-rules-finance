// Automatic database setup — the app migrates and seeds ITSELF.
//
// Why this exists: the first standalone build required a manual
// `npm run db:migrate` step against the Turso database before the site
// would work, and every failed deploy traced back to that step never
// having been run (the app then 500s on missing tables). Now the API
// route awaits ensureMigrated() before dispatching any action, so a
// fresh Vercel deploy with only TURSO_DATABASE_URL and
// TURSO_AUTH_TOKEN set works with zero manual database steps.
//
// How it works:
// - The drizzle migrations in drizzle/ are embedded in the server
//   bundle by scripts/gen-migrations.mjs — see migrations-data.ts.
// - A marker table `app_migrations` records which files have been
//   applied. Each file is applied inside ONE write transaction
//   together with its marker row, so a file is either fully applied
//   or not at all, and re-runs are no-ops (idempotent).
// - In-process, a single-flight promise makes concurrent first
//   requests share one setup run instead of racing each other.
//   Across serverless instances, the transaction + marker design
//   keeps it safe: a loser of the race sees the winner's marker and
//   skips, and "busy / already exists" outcomes are re-checked
//   against the marker table before being treated as failures.
// - A failure rejects the single-flight promise (and clears it, so
//   the next request retries) with a clear "Database setup failed: …"
//   message instead of hanging.

import { getClient } from "./db";
import { MIGRATIONS } from "./migrations-data";

const MARKER_TABLE = "app_migrations";
const SETUP_TIMEOUT_MS = 55_000;

let inflight: Promise<void> | null = null;

export function ensureMigrated(): Promise<void> {
  if (!inflight) {
    inflight = runSetup().catch((err) => {
      // Clear the cached promise so the next request retries setup
      // instead of being stuck with this failure forever.
      inflight = null;
      throw err;
    });
  }
  return inflight;
}

async function runSetup(): Promise<void> {
  const timeout = new Promise<never>((_, reject) => {
    const t = setTimeout(
      () =>
        reject(
          new Error(
            "Database setup timed out. Check that TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are correct, then reload.",
          ),
        ),
      SETUP_TIMEOUT_MS,
    );
    // Do not keep a serverless invocation alive just for this timer.
    (t as unknown as { unref?: () => void }).unref?.();
  });
  await Promise.race([applyMigrations(), timeout]);
}

async function appliedSet(): Promise<Set<string>> {
  const client = getClient();
  const rs = await client.execute(`SELECT name FROM ${MARKER_TABLE}`);
  return new Set(rs.rows.map((r) => String(r.name)));
}

async function applyMigrations(): Promise<void> {
  const client = getClient();
  try {
    await client.execute(
      `CREATE TABLE IF NOT EXISTS ${MARKER_TABLE} (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)`,
    );
    let applied = await appliedSet();
    if (MIGRATIONS.every((m) => applied.has(m.name))) return; // fast path

    for (const migration of MIGRATIONS) {
      if (applied.has(migration.name)) continue;
      await applyOne(migration.name, migration.sql);
      applied = await appliedSet();
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Database setup failed: ${message}`);
  }
}

async function applyOne(name: string, rawSql: string): Promise<void> {
  const client = getClient();
  // Migration files use drizzle's "--> statement-breakpoint" markers;
  // strip those lines and run the file as one multi-statement batch.
  const sql = rawSql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--> statement-breakpoint"))
    .join("\n");

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const tx = await client.transaction("write");
    try {
      await tx.executeMultiple(sql);
      await tx.execute({
        sql: `INSERT OR IGNORE INTO ${MARKER_TABLE} (name, applied_at) VALUES (?, ?)`,
        args: [name, Date.now()],
      });
      await tx.commit();
      return;
    } catch (err) {
      try {
        await tx.rollback();
      } catch {
        // Transaction already closed (e.g. commit raced) — nothing to undo.
      }
      // Another instance may have applied this file while we worked,
      // or the database was briefly busy. Re-check before failing.
      const applied = await appliedSet().catch(() => new Set<string>());
      if (applied.has(name)) return;
      const message = err instanceof Error ? err.message : String(err);
      const transient =
        /busy|locked|already exists|SQLITE_CONSTRAINT/i.test(message);
      if (!transient || attempt === maxAttempts) throw err;
      await new Promise((r) => setTimeout(r, 500 * attempt));
    } finally {
      try {
        tx.close();
      } catch {
        // Already closed.
      }
    }
  }
}
