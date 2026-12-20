-- Production received these columns before migration tracking was introduced.
ALTER TABLE "semesters" ADD COLUMN IF NOT EXISTS "community_prompt" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "semesters" ADD COLUMN IF NOT EXISTS "listing" jsonb;
