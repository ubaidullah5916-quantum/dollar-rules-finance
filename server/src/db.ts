// Database connection: drizzle ORM over libSQL.
//
// Production (Vercel): set TURSO_DATABASE_URL (libsql://…) and
// TURSO_AUTH_TOKEN in the project's Environment Variables — the data
// then lives in a Turso database and survives every deploy.
//
// Local development: with no env vars set, it falls back to a local
// SQLite file at ./local.db so `npm run dev` works with zero setup.
// (On Vercel the filesystem is ephemeral, so the fallback is only a
// convenience for your own machine — always set the Turso vars there.)

import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

export type Db = LibSQLDatabase<typeof schema>;

let cachedDb: Db | null = null;
let cachedClient: Client | null = null;

export function getClient(): Client {
  if (cachedClient) return cachedClient;
  const url = process.env.TURSO_DATABASE_URL || "file:local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
  cachedClient = createClient({ url, authToken });
  return cachedClient;
}

export function getDb(): Db {
  if (cachedDb) return cachedDb;
  cachedDb = drizzle(getClient(), { schema });
  return cachedDb;
}
