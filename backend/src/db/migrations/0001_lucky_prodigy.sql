ALTER TABLE "searches" ADD COLUMN "date_from" text;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "date_to" text;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "departure_day_of_week" integer;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "return_day_of_week" integer;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "departure_time_after" text;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "arrival_time_before" text;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "scraped_pairs" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "total_pairs" integer DEFAULT 1 NOT NULL;