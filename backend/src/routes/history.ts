import { Hono } from "hono";
import type { SearchService } from "../services/search.service";

export function createHistoryRoutes(searchService: SearchService) {
  const router = new Hono();

  router.get("/", async (c) => {
    const limit = parseInt(c.req.query("limit") || "20");
    const history = await searchService.getHistory(limit);
    return c.json({ data: history });
  });

  return router;
}
