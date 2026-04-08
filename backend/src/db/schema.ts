import { pgTable, uuid, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const searches = pgTable("searches", {
  id: uuid("id").primaryKey().defaultRandom(),
  originAirportCode: text("origin_airport_code").notNull(),
  searchMode: text("search_mode", { enum: ["explore", "destination"] }).notNull().default("explore"),
  destinationAirportCodes: jsonb("destination_airport_codes").$type<string[]>(),
  departureDate: text("departure_date"),
  returnDate: text("return_date"),
  dateFrom: text("date_from"),
  dateTo: text("date_to"),
  departureDayOfWeek: integer("departure_day_of_week"),
  returnDayOfWeek: integer("return_day_of_week"),
  departureTimeAfter: text("departure_time_after"),
  arrivalTimeBefore: text("arrival_time_before"),
  scrapedPairs: integer("scraped_pairs").notNull().default(0),
  totalPairs: integer("total_pairs").notNull().default(1),
  passengers: integer("passengers").notNull().default(1),
  status: text("status", {
    enum: ["pending", "scraping", "scraping_hotels", "analyzing", "completed", "failed"],
  }).notNull().default("pending"),
  errorMessage: text("error_message"),
  flightCount: integer("flight_count").notNull().default(0),
  hotelCount: integer("hotel_count").notNull().default(0),
  hotelFilters: jsonb("hotel_filters").$type<{
    enabled: boolean;
    topDestinations?: number;
    minStars?: number;
    minRating?: number;
    maxDistanceKm?: number;
    breakfastIncluded?: boolean;
  }>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const flights = pgTable("flights", {
  id: uuid("id").primaryKey().defaultRandom(),
  searchId: uuid("search_id").notNull().references(() => searches.id, { onDelete: "cascade" }),
  destinationAirportCode: text("destination_airport_code").notNull(),
  destinationCity: text("destination_city").notNull(),
  destinationCountry: text("destination_country"),
  airline: text("airline").notNull(),
  price: integer("price").notNull(),
  currency: text("currency").notNull().default("PLN"),
  departureTime: text("departure_time"),
  arrivalTime: text("arrival_time"),
  durationMinutes: integer("duration_minutes"),
  stops: integer("stops").notNull().default(0),
  stopCities: jsonb("stop_cities").$type<string[]>(),
  outboundDate: text("outbound_date"),
  returnDate: text("return_date"),
  bookingUrl: text("booking_url"),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const hotels = pgTable("hotels", {
  id: uuid("id").primaryKey().defaultRandom(),
  searchId: uuid("search_id").notNull().references(() => searches.id, { onDelete: "cascade" }),
  destinationCity: text("destination_city").notNull(),
  destinationCountry: text("destination_country"),
  name: text("name").notNull(),
  pricePerNight: integer("price_per_night").notNull(),
  totalPrice: integer("total_price").notNull(),
  currency: text("currency").notNull().default("PLN"),
  rating: integer("rating"),
  reviewCount: integer("review_count"),
  stars: integer("stars"),
  distanceFromCenter: text("distance_from_center"),
  distanceKm: integer("distance_km"),
  breakfastIncluded: integer("breakfast_included").notNull().default(0),
  imageUrl: text("image_url"),
  bookingUrl: text("booking_url"),
  checkInDate: text("check_in_date"),
  checkOutDate: text("check_out_date"),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const analyses = pgTable("analyses", {
  id: uuid("id").primaryKey().defaultRandom(),
  searchId: uuid("search_id").notNull().references(() => searches.id, { onDelete: "cascade" }).unique(),
  modelUsed: text("model_used").notNull(),
  summary: text("summary").notNull(),
  recommendations: jsonb("recommendations").$type<unknown[]>().notNull(),
  cheapestDestinations: jsonb("cheapest_destinations").$type<unknown[]>(),
  bestValueDestinations: jsonb("best_value_destinations").$type<unknown[]>(),
  inputTokens: integer("input_tokens"),
  outputTokens: integer("output_tokens"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
