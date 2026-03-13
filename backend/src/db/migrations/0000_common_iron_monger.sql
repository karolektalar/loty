CREATE TABLE IF NOT EXISTS "analyses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"search_id" uuid NOT NULL,
	"model_used" text NOT NULL,
	"summary" text NOT NULL,
	"recommendations" jsonb NOT NULL,
	"cheapest_destinations" jsonb,
	"best_value_destinations" jsonb,
	"input_tokens" integer,
	"output_tokens" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "analyses_search_id_unique" UNIQUE("search_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "flights" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"search_id" uuid NOT NULL,
	"destination_airport_code" text NOT NULL,
	"destination_city" text NOT NULL,
	"destination_country" text,
	"airline" text NOT NULL,
	"price" integer NOT NULL,
	"currency" text DEFAULT 'PLN' NOT NULL,
	"departure_time" text,
	"arrival_time" text,
	"duration_minutes" integer,
	"stops" integer DEFAULT 0 NOT NULL,
	"stop_cities" jsonb,
	"outbound_date" text,
	"return_date" text,
	"booking_url" text,
	"raw_data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "searches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"origin_airport_code" text NOT NULL,
	"departure_date" text,
	"return_date" text,
	"passengers" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"error_message" text,
	"flight_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "analyses" ADD CONSTRAINT "analyses_search_id_searches_id_fk" FOREIGN KEY ("search_id") REFERENCES "searches"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "flights" ADD CONSTRAINT "flights_search_id_searches_id_fk" FOREIGN KEY ("search_id") REFERENCES "searches"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
