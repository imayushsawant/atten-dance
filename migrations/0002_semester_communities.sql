CREATE TABLE "semester_communities" (
	"id" text PRIMARY KEY NOT NULL,
	"class_key" text,
	"class_details" jsonb,
	"first_listed_at" timestamp with time zone,
	CONSTRAINT "semester_communities_class_key_unique" UNIQUE("class_key")
);
--> statement-breakpoint
ALTER TABLE "semesters" ADD COLUMN "community_prompted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "semesters" ADD COLUMN "community_id" text;--> statement-breakpoint
ALTER TABLE "semesters" ADD CONSTRAINT "semesters_community_id_semester_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."semester_communities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "semesters_community_id_idx" ON "semesters" USING btree ("community_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "semesters_community_listing_idx" ON "semesters" USING btree ("community_id") WHERE "semesters"."listing" is not null;