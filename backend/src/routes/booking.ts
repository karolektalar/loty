import { Hono } from "hono";
import type { HotelScraperService } from "../services/hotel-scraper.service";

export function createBookingRoutes(hotelScraper: HotelScraperService) {
  const router = new Hono();

  router.get("/session", (c) => {
    return c.json({ data: { hasSession: hotelScraper.hasSession() } });
  });

  router.post("/login", async (c) => {
    try {
      await hotelScraper.startLoginSession();
      return c.json({ data: { success: true } });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      return c.json({ error: { code: "LOGIN_FAILED", message } }, 500);
    }
  });

  router.delete("/session", (c) => {
    hotelScraper.clearSession();
    return c.json({ data: { success: true } });
  });

  return router;
}
