// Single RPC endpoint for the whole app: POST { action, args }.
// Each action name maps to the Actions table in server/src/actions.ts.
// The request body is validated against the action's zod schema before
// the handler runs.
//
// Responses:
//   200 { result }                 — success
//   200 { result, invalidated }    — success, and the handler called
//                                    ctx.invalidateQueries()
//   400 { error }                  — unknown action / invalid arguments
//   500 { error }                  — the handler threw (its Error message
//                                    is the user-facing message)

import { NextResponse } from "next/server";
import { Actions } from "../../../server/src/actions";
import { getDb } from "../../../server/src/db";
import { ensureMigrated } from "../../../server/src/migrate";
import { makeCtx, type Ctx } from "../../../server/src/define-action";

interface LooseActionDef {
  request: { safeParse: (value: unknown) => { success: boolean; data?: unknown } };
  handler: (ctx: Ctx, args: never) => Promise<unknown>;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  let actionName = "";
  try {
    // Self-setup: on the first request(s) the app applies all
    // migrations to the configured database itself (idempotent,
    // single-flight — see server/src/migrate.ts), so a fresh deploy
    // needs no manual database step.
    await ensureMigrated();
    const body = (await req.json()) as { action?: unknown; args?: unknown };
    actionName = typeof body.action === "string" ? body.action : "";
    const def = (Actions as unknown as Record<string, LooseActionDef>)[actionName];
    if (!def) {
      return NextResponse.json(
        { error: `Unknown action: ${actionName || "(missing)"}` },
        { status: 400 },
      );
    }

    const parsed = def.request.safeParse(body.args ?? {});
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request. Please check the form and try again." },
        { status: 400 },
      );
    }

    const db = getDb();
    let invalidated = false;
    const ctx = makeCtx((() => db) as Ctx["db"], () => {
      invalidated = true;
    });

    const result = await def.handler(ctx, parsed.data as never);
    return NextResponse.json(invalidated ? { result, invalidated: true } : { result });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
