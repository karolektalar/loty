import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import type { SearchService } from "./services/search.service";
import type { AirportService } from "./services/airport.service";
import { createSearchRoutes } from "./routes/search";
import { createAirportRoutes } from "./routes/airports";
import { createHistoryRoutes } from "./routes/history";
import { createDestinationRoutes } from "./routes/destinations";
import { AppError } from "./utils/errors";

export interface AppServices {
  searchService: SearchService;
  airportService: AirportService;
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

  app.route("/api", api);

  return app;
}
