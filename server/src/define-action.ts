// Minimal local replacement for the Muse space SDK's action plumbing.
// An action is just a zod request schema, a zod response schema and an
// async handler; the HTTP layer (app/api/actions) validates the request,
// runs the handler with a Ctx, and returns the result as JSON. Nothing
// here depends on Muse/Hatch code.

import type { LibSQLDatabase } from "drizzle-orm/libsql";
import type { z } from "zod";

export interface Ctx {
  db: <S extends Record<string, unknown> = Record<string, unknown>>() => LibSQLDatabase<S>;
  invalidateQueries: () => void;
}

export function makeCtx(db: Ctx["db"], invalidateQueries: () => void): Ctx {
  return { db, invalidateQueries };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ActionDef<Req = any, Res = any> {
  description?: string;
  request: z.ZodType<Req>;
  response: z.ZodType<Res>;
  handler: (ctx: Ctx, args: Req) => Promise<Res>;
}

export function defineAction<Req, Res>(def: ActionDef<Req, Res>): ActionDef<Req, Res> {
  return def;
}

export type ActionsModule = Record<string, ActionDef>;
