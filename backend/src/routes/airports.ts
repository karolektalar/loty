import { Hono } from "hono";
import type { AirportService } from "../services/airport.service";

export function createAirportRoutes(airportService: AirportService) {
  const router = new Hono();

  router.get("/", (c) => {
    const q = c.req.query("q") || "";
    if (!q.trim()) {
      return c.json({ data: [] });
    }
    const results = airportService.search(q);
    return c.json({ data: results });
  });

  return router;
}
