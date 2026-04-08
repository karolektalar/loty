import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { serveStatic } from "hono/bun";
import { existsSync } from "fs";
import { join } from "path";
import type { SearchService } from "./services/search.service";
import type { AirportService } from "./services/airport.service";
import type { HotelScraperService } from "./services/hotel-scraper.service";
import { createSearchRoutes } from "./routes/search";
import { createAirportRoutes } from "./routes/airports";
import { createHistoryRoutes } from "./routes/history";
import { createDestinationRoutes } from "./routes/destinations";
import { createBookingRoutes } from "./routes/booking";
import { AppError } from "./utils/errors";

export interface AppServices {
  searchService: SearchService;
  airportService: AirportService;
  hotelScraperService: HotelScraperService;
}

export function createApp(services: AppServices) {
  const app = new Hono();

  // Middleware
  app.use("*", logger());
  app.use(
    "*",
    cors({
      origin: process.env.FRONTEND_URL || "http://localhost:5175",
      credentials: true,
    })
  );

  // Global error handler
  app.onError((err, c) => {
    console.error("Request error:", err);

    if (err instanceof AppError) {
      return c.json(
        { error: err.toJSON() },
        err.httpStatus as 400 | 404 | 500 | 502
      );
    }

    if (err.name === "ZodError") {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request",
            details: err,
          },
        },
        400
      );
    }

    return c.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "An internal error occurred",
        },
      },
      500
    );
  });

  // Health check
  app.get("/health", (c) => c.json({ status: "ok" }));

  // API routes
  const api = new Hono();
  api.route("/search", createSearchRoutes(services.searchService));
  api.route("/airports", createAirportRoutes(services.airportService));
  api.route("/history", createHistoryRoutes(services.searchService));
  api.route("/destinations", createDestinationRoutes());
  api.route("/booking", createBookingRoutes(services.hotelScraperService));

  app.route("/api", api);

  // Serve built frontend in production
  const frontendPath = join(import.meta.dir, "../../frontend/dist");
  if (existsSync(frontendPath)) {
    app.use("/*", serveStatic({ root: frontendPath }));
    // SPA fallback — serve index.html for all non-API, non-file routes
    app.get("*", serveStatic({ root: frontendPath, path: "index.html" }));
  }

  return app;
}
