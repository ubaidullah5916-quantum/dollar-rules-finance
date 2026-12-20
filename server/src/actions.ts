import { defineAction, type ActionsModule, type Ctx } from "./define-action";
import { z } from "zod";
import { desc, eq, isNull, or } from "drizzle-orm";
import * as schema from "./schema";

const interestSchema = z.enum(["trading", "investing", "debt-help", "retirement", "tax"]);

// Owner access for the standalone public deployment: the owner sets a
// private OWNER_ADMIN_KEY environment variable in Vercel (never in code,
// never shared). Owner-only actions require that exact key. If the env
// var is not set, owner access is disabled entirely — there is no preset
// or default password anywhere in this project.
const ownerKeySchema = z.string().trim().max(200).optional();

function isOwnerKey(key: string | undefined): boolean {
  const expected = process.env.OWNER_ADMIN_KEY;
  if (!expected || !key) return false;
  // Constant-time comparison so the key cannot be probed byte by byte.
  const a = new TextEncoder().encode(key);
  const b = new TextEncoder().encode(expected);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

// Single-level referral rewards program. Rewards are non-cash launch perks
// (points, Premium months, early access, badges) earned only for people a
// member personally referred. There are deliberately no downline levels and
// no commissions tied to investments, deposits, or trading.
export const POINTS_PER_REFERRAL = 10;
const TIERS = [
  { name: "Ambassador", min: 100 },
  { name: "Builder", min: 25 },
  { name: "Starter", min: 5 },
] as const;

function tierFor(count: number): { tier: string; nextTier: string | null; nextTierAt: number | null } {
  const current = TIERS.find((t) => count >= t.min);
  const ascending = [...TIERS].reverse();
  const next = ascending.find((t) => count < t.min);
  return {
    tier: current?.name ?? "Member",
    nextTier: next?.name ?? null,
    nextTierAt: next?.min ?? null,
  };
}

/** Canonical inbox identity: strips +tags and Gmail dots so variations of the
 *  same address cannot sign up twice or self-refer. */
function normalizeEmail(email: string): string {
  const lower = email.trim().toLowerCase();
  const at = lower.lastIndexOf("@");
  if (at < 1) return lower;
  let local = lower.slice(0, at);
  let domain = lower.slice(at + 1);
  const plus = local.indexOf("+");
  if (plus >= 0) local = local.slice(0, plus);
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.replaceAll(".", "");
    domain = "gmail.com";
  }
  return `${local}@${domain}`;
}

/** Privacy-safe display name: first name + last initial only. */
function displayName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0] ?? "Member";
  const last = parts.length > 1 ? parts[parts.length - 1] : undefined;
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

type Db = ReturnType<Ctx["db"]>;

/** Private dashboard access key, shown to the member once at signup. Only its
 *  hash is stored; the public referral code is never a credential. */
function generateAccessKey(): string {
  const charset = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const part = () =>
    Array.from({ length: 4 }, () => charset[Math.floor(Math.random() * charset.length)]).join("");
  return `${part()}-${part()}`;
}

async function hashAccessKey(key: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(key.trim().toUpperCase()),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function generateReferralCode(db: Db, name: string): Promise<string> {
  const base =
    name
      .trim()
      .split(/\s+/)[0]
      ?.toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6) || "DRF";
  const charset = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 25; attempt++) {
    let suffix = "";
    for (let i = 0; i < 4; i++) {
      suffix += charset[Math.floor(Math.random() * charset.length)];
    }
    const code = `${base}-${suffix}`;
    const clash = await db
      .select({ id: schema.waitlistEntries.id })
      .from(schema.waitlistEntries)
      .where(eq(schema.waitlistEntries.referralCode, code))
      .limit(1);
    if (clash.length === 0) return code;
  }
  return `DRF-${Date.now().toString(36).toUpperCase()}`;
}

/** Members who joined before the referral program get a code on first touch. */
async function backfillReferralCodes(db: Db): Promise<void> {
  const missing = await db
    .select()
    .from(schema.waitlistEntries)
    .where(isNull(schema.waitlistEntries.referralCode));
  for (const row of missing) {
    const code = await generateReferralCode(db, row.name);
    await db
      .update(schema.waitlistEntries)
      .set({
        referralCode: code,
        normalizedEmail: row.normalizedEmail ?? normalizeEmail(row.email),
      })
      .where(eq(schema.waitlistEntries.id, row.id));
  }
}

const entrySchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  interest: interestSchema,
  created_at: z.string(),
  referral_code: z.string().nullable(),
  referred_by_code: z.string().nullable(),
  referral_count: z.number(),
  points: z.number(),
});

export const Actions = {
  getSiteStatus: defineAction({
    description:
      "Reports whether the current viewer is the site owner, so the owner-only waitlist view can be shown.",
    request: z.object({ ownerKey: ownerKeySchema }),
    response: z.object({ isOwner: z.boolean() }),
    async handler(_ctx, args) {
      return { isOwner: isOwnerKey(args.ownerKey) };
    },
  }),

  joinWaitlist: defineAction({
    description:
      "Adds a visitor to the Dollar Rules Finance launch waitlist, attributes an optional single-level referral code, returns the member's own referral code, and blocks duplicate or self-referral signups.",
    request: z.object({
      name: z.string().trim().min(1, "Please enter your name.").max(80),
      email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please enter a valid email address.")
        .max(160),
      interest: interestSchema,
      referralCode: z.string().trim().max(24).optional(),
    }),
    response: z.object({
      status: z.enum(["joined", "already-joined"]),
      message: z.string(),
      // Only returned on a fresh signup. A duplicate signup never reveals the
      // existing member's code or access key to an unauthenticated caller.
      referralCode: z.string().nullable(),
      accessKey: z.string().nullable(),
      referralApplied: z.boolean(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await backfillReferralCodes(db);
      const normalized = normalizeEmail(args.email);
      const invitedBy = args.referralCode?.trim().toUpperCase() || null;

      const existingRows = await db
        .select()
        .from(schema.waitlistEntries)
        .where(
          or(
            eq(schema.waitlistEntries.email, args.email),
            eq(schema.waitlistEntries.normalizedEmail, normalized),
          ),
        )
        .limit(1);
      const existing = existingRows[0];
      if (existing) {
        const selfReferral = invitedBy !== null && invitedBy === existing.referralCode;
        return {
          status: "already-joined" as const,
          message: selfReferral
            ? "You're already on the list, and self-referrals don't earn rewards — share your code with friends instead. Each friend who joins with it earns you reward points. Open your referral dashboard with your email and private access key to see your code."
            : "You're already on the list with this email — address variations of the same inbox count once, so there's no need to sign up twice. Open your referral dashboard with your email and private access key to see your code and points.",
          referralCode: null,
          accessKey: null,
          referralApplied: false,
        };
      }

      let referredByCode: string | null = null;
      let referralApplied = false;
      if (invitedBy) {
        const referrerRows = await db
          .select()
          .from(schema.waitlistEntries)
          .where(eq(schema.waitlistEntries.referralCode, invitedBy))
          .limit(1);
        const referrer = referrerRows[0];
        // Self-referral via an address variation is already caught by the
        // normalized-email duplicate check above; this guards the rest.
        if (referrer && normalizeEmail(referrer.email) !== normalized) {
          referredByCode = invitedBy;
          referralApplied = true;
        }
      }

      const ownCode = await generateReferralCode(db, args.name);
      const accessKey = generateAccessKey();
      await db.insert(schema.waitlistEntries).values({
        name: args.name,
        email: args.email,
        normalizedEmail: normalized,
        interest: args.interest,
        referralCode: ownCode,
        referredByCode,
        dashboardKeyHash: await hashAccessKey(accessKey),
      });
      ctx.invalidateQueries();
      return {
        status: "joined" as const,
        message: referralApplied
          ? "You're on the list, and your friend's referral was counted — they earn the points for inviting you. Share your own code below: every friend who joins with it earns you reward points toward free Premium months at launch."
          : invitedBy
            ? "You're on the list. That referral code wasn't recognized, so no referral was counted — but your own code below is ready to share for reward points."
            : "You're on the list. Share your referral code below — every friend who joins with it earns you reward points toward free Premium months at launch.",
        referralCode: ownCode,
        accessKey,
        referralApplied,
      };
    },
  }),

  getReferralDashboard: defineAction({
    description:
      "Looks up a member's single-level referral dashboard by their email and private access key (issued once at signup): direct referral count, points, tier, progress, and recent referred signups.",
    request: z.object({
      email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please enter a valid email address.")
        .max(160),
      accessKey: z.string().trim().min(1, "Please enter your private access key.").max(24),
    }),
    response: z.object({
      found: z.boolean(),
      name: z.string().nullable(),
      referralCode: z.string().nullable(),
      referralCount: z.number(),
      points: z.number(),
      tier: z.string().nullable(),
      nextTier: z.string().nullable(),
      nextTierAt: z.number().nullable(),
      recentReferrals: z.array(
        z.object({
          displayName: z.string(),
          interest: interestSchema,
          joined_at: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await backfillReferralCodes(db);
      const rows = await db
        .select()
        .from(schema.waitlistEntries)
        .where(eq(schema.waitlistEntries.email, args.email))
        .limit(1);
      const member = rows[0];
      const keyHash = await hashAccessKey(args.accessKey);
      if (!member || !member.dashboardKeyHash || member.dashboardKeyHash !== keyHash) {
        return {
          found: false,
          name: null,
          referralCode: null,
          referralCount: 0,
          points: 0,
          tier: null,
          nextTier: null,
          nextTierAt: null,
          recentReferrals: [],
        };
      }
      const code = member.referralCode ?? "";
      const referred = await db
        .select()
        .from(schema.waitlistEntries)
        .where(eq(schema.waitlistEntries.referredByCode, code))
        .orderBy(desc(schema.waitlistEntries.id));
      const count = referred.length;
      const { tier, nextTier, nextTierAt } = tierFor(count);
      return {
        found: true,
        name: member.name,
        referralCode: member.referralCode,
        referralCount: count,
        points: count * POINTS_PER_REFERRAL,
        tier,
        nextTier,
        nextTierAt,
        recentReferrals: referred.slice(0, 10).map((row) => ({
          displayName: displayName(row.name),
          interest: row.interest,
          joined_at: row.createdAt.toISOString(),
        })),
      };
    },
  }),

  getLeaderboard: defineAction({
    description:
      "Returns the public referral leaderboard (first name and last initial only) ranked by direct referred signups, plus program totals.",
    request: z.object({}),
    response: z.object({
      leaders: z.array(
        z.object({
          displayName: z.string(),
          referralCount: z.number(),
          points: z.number(),
          tier: z.string(),
        }),
      ),
      totalMembers: z.number(),
      totalAttributed: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await backfillReferralCodes(db);
      const rows = await db.select().from(schema.waitlistEntries);
      const counts = new Map<string, number>();
      let totalAttributed = 0;
      for (const row of rows) {
        if (row.referredByCode) {
          totalAttributed += 1;
          counts.set(row.referredByCode, (counts.get(row.referredByCode) ?? 0) + 1);
        }
      }
      const leaders = rows
        .filter((row) => row.referralCode && (counts.get(row.referralCode) ?? 0) > 0)
        .map((row) => {
          const count = counts.get(row.referralCode as string) ?? 0;
          return {
            displayName: displayName(row.name),
            referralCount: count,
            points: count * POINTS_PER_REFERRAL,
            tier: tierFor(count).tier,
          };
        })
        .sort((a, b) => b.referralCount - a.referralCount)
        .slice(0, 10);
      return { leaders, totalMembers: rows.length, totalAttributed };
    },
  }),

  listWaitlist: defineAction({
    description:
      "Lists waitlist signups with referral codes, who referred whom, direct referral counts, and points; owner-only (requires the OWNER_ADMIN_KEY), returns authorized=false otherwise.",
    request: z.object({ ownerKey: ownerKeySchema }),
    response: z.object({
      authorized: z.boolean(),
      count: z.number(),
      totalAttributed: z.number(),
      entries: z.array(entrySchema),
    }),
    async handler(ctx, args) {
      if (!isOwnerKey(args.ownerKey)) {
        return { authorized: false, count: 0, totalAttributed: 0, entries: [] };
      }
      const db = ctx.db<typeof schema>();
      await backfillReferralCodes(db);
      const rows = await db
        .select()
        .from(schema.waitlistEntries)
        .orderBy(desc(schema.waitlistEntries.id));
      const counts = new Map<string, number>();
      let totalAttributed = 0;
      for (const row of rows) {
        if (row.referredByCode) {
          totalAttributed += 1;
          counts.set(row.referredByCode, (counts.get(row.referredByCode) ?? 0) + 1);
        }
      }
      return {
        authorized: true,
        count: rows.length,
        totalAttributed,
        entries: rows.map((row) => {
          const referralCount = row.referralCode ? (counts.get(row.referralCode) ?? 0) : 0;
          return {
            id: row.id,
            name: row.name,
            email: row.email,
            interest: row.interest,
            created_at: row.createdAt.toISOString(),
            referral_code: row.referralCode,
            referred_by_code: row.referredByCode,
            referral_count: referralCount,
            points: referralCount * POINTS_PER_REFERRAL,
          };
        }),
      };
    },
  }),

  resetDashboardKey: defineAction({
    description:
      "Issues a member a fresh private dashboard access key (for members who lost theirs or joined before keys existed); owner-only, returns the new key once.",
    request: z.object({ id: z.number().int().positive(), ownerKey: ownerKeySchema }),
    response: z.object({
      reset: z.boolean(),
      accessKey: z.string().nullable(),
      referralCode: z.string().nullable(),
    }),
    async handler(ctx, args) {
      if (!isOwnerKey(args.ownerKey)) {
        return { reset: false, accessKey: null, referralCode: null };
      }
      const db = ctx.db<typeof schema>();
      await backfillReferralCodes(db);
      const rows = await db
        .select()
        .from(schema.waitlistEntries)
        .where(eq(schema.waitlistEntries.id, args.id))
        .limit(1);
      const member = rows[0];
      if (!member) return { reset: false, accessKey: null, referralCode: null };
      const accessKey = generateAccessKey();
      await db
        .update(schema.waitlistEntries)
        .set({ dashboardKeyHash: await hashAccessKey(accessKey) })
        .where(eq(schema.waitlistEntries.id, member.id));
      return { reset: true, accessKey, referralCode: member.referralCode };
    },
  }),

  removeWaitlistEntry: defineAction({
    description: "Removes one waitlist signup by id; owner-only (requires the OWNER_ADMIN_KEY).",
    request: z.object({ id: z.number().int().positive(), ownerKey: ownerKeySchema }),
    response: z.object({ removed: z.boolean() }),
    async handler(ctx, args) {
      if (!isOwnerKey(args.ownerKey)) {
        return { removed: false };
      }
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.waitlistEntries)
        .where(eq(schema.waitlistEntries.id, args.id));
      ctx.invalidateQueries();
      return { removed: true };
    },
  }),
} satisfies ActionsModule;
