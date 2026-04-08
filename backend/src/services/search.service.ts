import { eq, desc, asc, sql } from "drizzle-orm";
import type { Database } from "../db";
import { searches, flights, analyses, hotels } from "../db/schema";
import type { FlightScraperService } from "./flight-scraper.service";
import type { HotelScraperService } from "./hotel-scraper.service";
import type { ClaudeAnalysisService } from "./claude-analysis.service";
import { NotFoundError } from "../utils/errors";
import { generateDatePairs } from "../utils/date-pairs";
import type { CreateSearchRequest, ScrapedFlight, HotelFilters } from "@loty/shared";

const SCRAPE_CONCURRENCY = 3;

async function runWithConcurrency(
  tasks: Array<() => Promise<void>>,
  concurrency: number,
  delay?: { min: number; max: number },
): Promise<void> {
  let next = 0;

  async function worker() {
    while (next < tasks.length) {
      const i = next++;
      await tasks[i]!();
      if (delay && next < tasks.length) {
        const ms = delay.min + Math.random() * (delay.max - delay.min);
        await new Promise((r) => setTimeout(r, ms));
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker()),
  );
}

export class SearchService {
  constructor(
    private db: Database,
    private scraper: FlightScraperService,
    private hotelScraper: HotelScraperService,
    private analyzer: ClaudeAnalysisService,
  ) {}

  async createSearch(params: CreateSearchRequest) {
    const [search] = await this.db
      .insert(searches)
      .values({
        originAirportCode: params.originAirportCode,
        searchMode: params.searchMode ?? "explore",
        destinationAirportCodes: params.destinationAirportCodes ?? null,
        departureDate: params.departureDate ?? null,
        returnDate: params.returnDate ?? null,
        dateFrom: params.dateFrom ?? null,
        dateTo: params.dateTo ?? null,
        departureDayOfWeek: params.departureDayOfWeek ?? null,
        returnDayOfWeek: params.returnDayOfWeek ?? null,
        departureTimeAfter: params.departureTimeAfter ?? null,
        arrivalTimeBefore: params.arrivalTimeBefore ?? null,
        passengers: params.passengers ?? 1,
        hotelFilters: params.hotelFilters ?? null,
      })
      .returning();

    // Kick off async processing
    this.processSearch(search!.id).catch((err) => {
      console.error(`Search ${search!.id} failed:`, err);
    });

    return search!;
  }

  async getSearch(id: string) {
    const search = await this.db.query.searches.findFirst({
      where: eq(searches.id, id),
    });
    if (!search) throw new NotFoundError("Search", id);
    return search;
  }

  async getSearchFlights(searchId: string) {
    return this.db.query.flights.findMany({
      where: eq(flights.searchId, searchId),
    });
  }

  async getSearchFlightsPaginated(searchId: string, options: {
    limit: number;
    offset: number;
    bestPerDestination: boolean;
  }): Promise<{ flights: (typeof flights.$inferSelect)[]; total: number }> {
    const { limit, offset, bestPerDestination } = options;

    if (bestPerDestination) {
      // Fetch all flights, deduplicate by destination keeping cheapest
      const allFlights = await this.db.query.flights.findMany({
        where: eq(flights.searchId, searchId),
        orderBy: asc(flights.price),
      });

      const seen = new Set<string>();
      const bestFlights = allFlights.filter((f) => {
        if (seen.has(f.destinationAirportCode)) return false;
        seen.add(f.destinationAirportCode);
        return true;
      });

      return {
        flights: bestFlights.slice(offset, offset + limit),
        total: bestFlights.length,
      };
    }

    // Normal pagination
    const countResult = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(flights)
      .where(eq(flights.searchId, searchId));
    const total = countResult[0]?.count ?? 0;

    const result = await this.db.query.flights.findMany({
      where: eq(flights.searchId, searchId),
      orderBy: asc(flights.price),
      limit,
      offset,
    });

    return { flights: result, total };
  }

  async getSearchAnalysis(searchId: string) {
    return this.db.query.analyses.findFirst({
      where: eq(analyses.searchId, searchId),
    });
  }

  async getSearchHotelsPaginated(searchId: string, options: {
    limit: number;
    offset: number;
  }): Promise<{ hotels: (typeof hotels.$inferSelect)[]; total: number }> {
    const { limit, offset } = options;

    const countResult = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(hotels)
      .where(eq(hotels.searchId, searchId));
    const total = countResult[0]?.count ?? 0;

    const result = await this.db.query.hotels.findMany({
      where: eq(hotels.searchId, searchId),
      orderBy: asc(hotels.totalPrice),
      limit,
      offset,
    });

    return { hotels: result, total };
  }

  async getHistory(limit = 20) {
    return this.db.query.searches.findMany({
      orderBy: desc(searches.createdAt),
      limit,
    });
  }

  private async processSearch(searchId: string): Promise<void> {
    try {
      await this.updateStatus(searchId, "scraping");

      const search = await this.getSearch(searchId);

      const datePairs = this.buildDatePairs(search);
      const scrapeJobs = this.buildScrapeJobs(search, datePairs);

      await this.db
        .update(searches)
        .set({ totalPairs: scrapeJobs.length, updatedAt: new Date() })
        .where(eq(searches.id, searchId));

      let totalFlightCount = 0;
      let completedPairs = 0;
      let successCount = 0;

      const flightTasks = scrapeJobs.map((job, i) => async () => {
        try {
          const scraped = await job();

          const filtered = scraped.filter((f) => {
            if (search.departureTimeAfter && f.departureTime && f.departureTime < search.departureTimeAfter) {
              return false;
            }
            if (search.arrivalTimeBefore && f.arrivalTime && f.arrivalTime > search.arrivalTimeBefore) {
              return false;
            }
            return true;
          });

          if (filtered.length > 0) {
            const flightRecords = filtered.map((f) => ({
              searchId,
              destinationAirportCode: f.destinationAirportCode || "???",
              destinationCity: f.destinationCity,
              destinationCountry: f.destinationCountry ?? null,
              airline: f.airline,
              price: f.price,
              currency: f.currency,
              departureTime: f.departureTime ?? null,
              arrivalTime: f.arrivalTime ?? null,
              durationMinutes: f.durationMinutes ?? null,
              stops: f.stops,
              stopCities: f.stopCities ?? null,
              outboundDate: f.outboundDate ?? null,
              returnDate: f.returnDate ?? null,
              bookingUrl: f.bookingUrl ?? null,
              rawData: f as unknown as Record<string, unknown>,
            }));
            await this.db.insert(flights).values(flightRecords);
            totalFlightCount += filtered.length;
          }

          successCount++;
        } catch (err) {
          console.error(`Scrape job ${i + 1}/${scrapeJobs.length} failed:`, err);
        }

        completedPairs++;
        await this.db
          .update(searches)
          .set({ scrapedPairs: completedPairs, flightCount: totalFlightCount, updatedAt: new Date() })
          .where(eq(searches.id, searchId));
      });

      await runWithConcurrency(flightTasks, SCRAPE_CONCURRENCY, { min: 3000, max: 5000 });

      if (successCount === 0 && scrapeJobs.length > 0) {
        throw new Error("All scrape jobs failed");
      }

      if (totalFlightCount === 0) {
        await this.updateStatus(searchId, "completed");
        return;
      }

      // Hotel scraping
      const hotelFilters = search.hotelFilters as HotelFilters | null;
      if (hotelFilters?.enabled) {
        await this.updateStatus(searchId, "scraping_hotels");

        try {
          const allFlights = await this.getSearchFlights(searchId);

          // Group by destination, keep cheapest flight per city
          const cheapestByCity = new Map<string, typeof allFlights[number]>();
          for (const f of allFlights) {
            if (!f.outboundDate || !f.returnDate) continue;
            const existing = cheapestByCity.get(f.destinationCity);
            if (!existing || f.price < existing.price) {
              cheapestByCity.set(f.destinationCity, f);
            }
          }

          // Sort by cheapest price, then take top N if configured
          let sortedFlights = Array.from(cheapestByCity.values()).sort((a, b) => a.price - b.price);
          const topN = hotelFilters.topDestinations;
          if (topN) {
            sortedFlights = sortedFlights.slice(0, topN);
          }

          const destinations = sortedFlights.map((f) => ({
            city: f.destinationCity,
            country: f.destinationCountry,
            checkIn: f.outboundDate!,
            checkOut: f.returnDate!,
          }));

          let totalHotelCount = 0;

          const hotelTasks = destinations.map((dest) => async () => {
            try {
              const scrapedHotels = await this.hotelScraper.scrapeHotels(
                dest.city,
                dest.country,
                dest.checkIn,
                dest.checkOut,
                search.passengers,
                hotelFilters,
              );

              if (scrapedHotels.length > 0) {
                const checkInDate = dest.checkIn;
                const checkOutDate = dest.checkOut;
                const nights = Math.max(1, Math.round(
                  (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24)
                ));

                const hotelRecords = scrapedHotels.map((h) => ({
                  searchId,
                  destinationCity: dest.city,
                  destinationCountry: dest.country,
                  name: h.name,
                  pricePerNight: h.pricePerNight ?? Math.round(h.totalPrice / nights),
                  totalPrice: h.totalPrice,
                  currency: h.currency,
                  rating: h.rating != null ? Math.round(h.rating * 10) : null,
                  reviewCount: h.reviewCount ?? null,
                  stars: h.stars ?? null,
                  distanceFromCenter: h.distanceFromCenter ?? null,
                  distanceKm: h.distanceKm != null ? Math.round(h.distanceKm * 1000) : null,
                  breakfastIncluded: h.breakfastIncluded ? 1 : 0,
                  imageUrl: h.imageUrl ?? null,
                  bookingUrl: h.bookingUrl ?? null,
                  checkInDate,
                  checkOutDate,
                  rawData: h as unknown as Record<string, unknown>,
                }));

                await this.db.insert(hotels).values(hotelRecords);
                totalHotelCount += scrapedHotels.length;
              }

              await this.db
                .update(searches)
                .set({ hotelCount: totalHotelCount, updatedAt: new Date() })
                .where(eq(searches.id, searchId));
            } catch (err) {
              console.error(`Hotel scraping failed for ${dest.city}:`, err);
            }
          });

          await runWithConcurrency(hotelTasks, SCRAPE_CONCURRENCY, { min: 4000, max: 7000 });
        } catch (hotelError) {
          console.error("Hotel scraping phase failed:", hotelError);
        }
      }

      // Analyze with Claude
      await this.updateStatus(searchId, "analyzing");

      try {
        const allFlights = await this.getSearchFlights(searchId);
        const analysis = await this.analyzer.analyzeFlights(
          search.originAirportCode,
          allFlights.map((f) => ({
            destinationCity: f.destinationCity,
            airline: f.airline,
            price: f.price,
            currency: f.currency,
            stops: f.stops,
            durationMinutes: f.durationMinutes ?? undefined,
          })),
        );

        await this.db.insert(analyses).values({
          searchId,
          modelUsed: analysis.modelUsed,
          summary: analysis.summary,
          recommendations: analysis.recommendations,
          cheapestDestinations: analysis.cheapestDestinations,
          bestValueDestinations: analysis.bestValueDestinations,
          inputTokens: analysis.inputTokens,
          outputTokens: analysis.outputTokens,
        });
      } catch (analysisError) {
        console.error("Claude analysis failed:", analysisError);
      }

      await this.updateStatus(searchId, "completed");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      await this.db
        .update(searches)
        .set({
          status: "failed",
          errorMessage: message,
          updatedAt: new Date(),
        })
        .where(eq(searches.id, searchId));
    }
  }

  private buildDatePairs(
    search: Awaited<ReturnType<SearchService["getSearch"]>>,
  ): { departureDate: string; returnDate?: string }[] {
    if (search.dateFrom && search.dateTo) {
      return generateDatePairs(
        search.dateFrom,
        search.dateTo,
        search.departureDayOfWeek ?? undefined,
        search.returnDayOfWeek ?? undefined,
      );
    }
    const dep = search.departureDate ?? "";
    return [{ departureDate: dep, returnDate: search.returnDate ?? undefined }];
  }

  private buildScrapeJobs(
    search: Awaited<ReturnType<SearchService["getSearch"]>>,
    datePairs: { departureDate: string; returnDate?: string }[],
  ): Array<() => Promise<ScrapedFlight[]>> {
    if (search.searchMode === "destination") {
      const destinationCodes = (search.destinationAirportCodes as string[]) || [];
      return destinationCodes.flatMap((destCode) =>
        datePairs.map((pair) => () =>
          this.scraper.scrapeRoute(
            search.originAirportCode,
            destCode,
            pair.departureDate,
            pair.returnDate,
          ),
        ),
      );
    }

    return datePairs.map((pair) => () =>
      this.scraper.scrapeFlights(
        search.originAirportCode,
        pair.departureDate || undefined,
        pair.returnDate,
      ),
    );
  }

  private async updateStatus(
    id: string,
    status: "pending" | "scraping" | "scraping_hotels" | "analyzing" | "completed" | "failed",
  ) {
    await this.db
      .update(searches)
      .set({ status, updatedAt: new Date() })
      .where(eq(searches.id, id));
  }
}
