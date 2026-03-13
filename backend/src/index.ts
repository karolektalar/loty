import { serve } from "bun";
import { db } from "./db";
import { AirportService, FlightScraperService, ClaudeAnalysisService, SearchService } from "./services";
import { createApp } from "./app";

const port = process.env.PORT || 3111;

console.log("Initializing services...");

const airportService = new AirportService();
const flightScraperService = new FlightScraperService();
const claudeAnalysisService = new ClaudeAnalysisService();
const searchService = new SearchService(db, flightScraperService, claudeAnalysisService);

const app = createApp({
  searchService,
  airportService,
});

console.log(`Starting server on port ${port}...`);

serve({
  fetch: app.fetch,
  port: Number(port),
});

console.log(`Server running at http://localhost:${port}`);
console.log(`API available at http://localhost:${port}/api`);
console.log(`Health check at http://localhost:${port}/health`);
