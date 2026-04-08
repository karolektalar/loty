CREATE TABLE IF NOT EXISTS "hotels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"search_id" uuid NOT NULL,
	"destination_city" text NOT NULL,
	"destination_country" text,
	"name" text NOT NULL,
	"price_per_night" integer NOT NULL,
	"total_price" integer NOT NULL,
	"currency" text DEFAULT 'PLN' NOT NULL,
	"rating" integer,
	"review_count" integer,
	"stars" integer,
	"distance_from_center" text,
	"distance_km" integer,
	"breakfast_included" integer DEFAULT 0 NOT NULL,
	"image_url" text,
	"booking_url" text,
	"check_in_date" text,
	"check_out_date" text,
	"raw_data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "hotel_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "searches" ADD COLUMN "hotel_filters" jsonb;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "hotels" ADD CONSTRAINT "hotels_search_id_searches_id_fk" FOREIGN KEY ("search_id") REFERENCES "searches"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
