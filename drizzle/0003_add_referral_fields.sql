ALTER TABLE waitlist_entries ADD COLUMN normalized_email text;
--> statement-breakpoint
ALTER TABLE waitlist_entries ADD COLUMN referral_code text;
--> statement-breakpoint
ALTER TABLE waitlist_entries ADD COLUMN referred_by_code text;
--> statement-breakpoint
CREATE UNIQUE INDEX waitlist_entries_referral_code_unique ON waitlist_entries (referral_code);
--> statement-breakpoint
CREATE UNIQUE INDEX waitlist_entries_normalized_email_unique ON waitlist_entries (normalized_email);
--> statement-breakpoint
UPDATE waitlist_entries SET normalized_email = lower(email) WHERE normalized_email IS NULL;
