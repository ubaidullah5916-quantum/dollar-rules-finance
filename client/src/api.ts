// Typed RPC client. Types come straight from `server/src/actions.ts` — no
// codegen. Each property access returns an async function that POSTs
// `{ action, args }` to `/api/actions` and resolves with the typed result.
//
// This replaces the Muse space SDK client (`createActionClient` from
// "@hatch/space-sdk/client") with plain fetch. Error behaviour matches the
// original: when the server action throws, the call rejects with an Error
// carrying the server's message. When the server reports that a mutation
// invalidated cached data, all react-query caches are invalidated so the
// UI refetches — the same contract ctx.invalidateQueries() had.
//
// `import type { Actions }` is type-only by design: the client bundle
// never pulls in any server runtime.

import type { Actions } from "../../server/src/actions";
import { queryClient } from "./query-client";

type ActionClient<A> = {
  [K in keyof A]: A[K] extends {
    handler: (ctx: never, args: infer Req) => Promise<infer Res>;
  }
    ? (args: Req) => Promise<Res>
    : never;
};

async function call(action: string, args: unknown): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch("/api/actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args: args ?? {} }),
    });
  } catch {
    throw new Error("Network error. Please check your connection and try again.");
  }
  const data = (await res.json().catch(() => null)) as {
    result?: unknown;
    error?: string;
    invalidated?: boolean;
  } | null;
  if (!res.ok || !data || typeof data.error === "string") {
    throw new Error(data?.error ?? `Request failed (${res.status}). Please try again.`);
  }
  if (data.invalidated) {
    void queryClient.invalidateQueries();
  }
  return data.result;
}

function createActionClient<A>(): ActionClient<A> {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (typeof prop !== "string") return undefined;
        return (args: unknown) => call(prop, args);
      },
    },
  ) as ActionClient<A>;
}

export const api = createActionClient<typeof Actions>();

export type ApiRequest<C, K extends keyof C> = C[K] extends (
  args: infer A,
) => Promise<unknown>
  ? A
  : never;

export type ApiResponse<C, K extends keyof C> = C[K] extends (
  args: never,
) => Promise<infer R>
  ? R
  : never;
