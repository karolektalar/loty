import { Hono } from "hono";
import type { SearchService } from "../services/search.service";
import { createSearchSchema } from "../utils/validation";
import { ValidationError } from "../utils/errors";

export function createSearchRoutes(searchService: SearchService) {
  const router = new Hono();

  // Create new search
  router.post("/", async (c) => {
    const body = await c.req.json();
    const parsed = createSearchSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid search parameters", {
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const search = await searchService.createSearch(parsed.data);

    return c.json({ data: search }, 201);
  });

  // Get search status (no flights — use /flights endpoint for paginated results)
  router.get("/:id", async (c) => {
    const id = c.req.param("id");
    const search = await searchService.getSearch(id);
    return c.json({ data: search });
  });

  // Get paginated flights for a search
  router.get("/:id/flights", async (c) => {
    const id = c.req.param("id");
    const limit = Math.min(parseInt(c.req.query("limit") || "50"), 200);
    const offset = parseInt(c.req.query("offset") || "0");
    const bestPerDestination = c.req.query("bestPerDestination") === "true";

    const result = await searchService.getSearchFlightsPaginated(id, {
      limit,
      offset,
      bestPerDestination,
    });

    return c.json({ data: result.flights, total: result.total });
  });

  // Get paginated hotels for a search
  router.get("/:id/hotels", async (c) => {
    const id = c.req.param("id");
    const limit = Math.min(parseInt(c.req.query("limit") || "50"), 200);
    const offset = parseInt(c.req.query("offset") || "0");

    const result = await searchService.getSearchHotelsPaginated(id, { limit, offset });

    return c.json({ data: result.hotels, total: result.total });
  });

  // Get search analysis
  router.get("/:id/analysis", async (c) => {
    const id = c.req.param("id");
    const analysis = await searchService.getSearchAnalysis(id);
    return c.json({ data: analysis ?? null });
  });

  return router;
}
