import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const waitlistEntries = sqliteTable("waitlist_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  // Canonical form of the email (plus-tags stripped, Gmail dots removed) so
  // address variations of the same inbox cannot sign up or self-refer twice.
  normalizedEmail: text("normalized_email"),
  interest: text("interest", {
    enum: ["trading", "investing", "debt-help", "retirement", "tax"],
  }).notNull(),
  // This member's own single-level referral code, shared with friends.
  referralCode: text("referral_code").unique(),
  // The referral code of the member who personally invited this signup.
  // Single level only: there is deliberately no downline/upline chain.
  referredByCode: text("referred_by_code"),
  // SHA-256 hash of the member's private dashboard access key. The referral
  // code is public (shared with friends) and must never act as a credential.
  dashboardKeyHash: text("dashboard_key_hash"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
