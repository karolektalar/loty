import { Hono } from "hono";
import destinations from "../data/waw-destinations.json";

export function createDestinationRoutes() {
  const router = new Hono();

  router.get("/", (c) => {
    return c.json({ data: destinations });
  });

  return router;
}
