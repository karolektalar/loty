ALTER TABLE "searches" ADD COLUMN "search_mode" text DEFAULT 'explore' NOT NULL;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "destination_airport_codes" jsonb;