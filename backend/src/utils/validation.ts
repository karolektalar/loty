import { z } from "zod";
import { generateDatePairs } from "./date-pairs";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^\d{2}:\d{2}$/;

export const createSearchSchema = z.object({
  originAirportCode: z.string().min(3).max(4).toUpperCase(),
  searchMode: z.enum(["explore", "destination"]).default("explore"),
  destinationAirportCodes: z.array(z.string().min(3).max(4).toUpperCase()).max(100).optional(),
  departureDate: z.string().regex(dateRegex).optional(),
  returnDate: z.string().regex(dateRegex).optional(),
  dateFrom: z.string().regex(dateRegex).optional(),
  dateTo: z.string().regex(dateRegex).optional(),
  departureDayOfWeek: z.number().int().min(0).max(6).optional(),
  returnDayOfWeek: z.number().int().min(0).max(6).optional(),
  departureTimeAfter: z.string().regex(timeRegex).optional(),
  arrivalTimeBefore: z.string().regex(timeRegex).optional(),
  passengers: z.number().int().min(1).max(9).default(1),
  hotelFilters: z.object({
    enabled: z.boolean(),
    topDestinations: z.number().int().min(1).max(50).optional(),
    minStars: z.number().int().min(1).max(5).default(4),
    minRating: z.number().min(1).max(10).default(8.0),
    maxDistanceKm: z.number().min(0.1).max(50).default(3),
    breakfastIncluded: z.boolean().default(true),
  }).optional(),
}).refine(
  (data) => !((data.dateFrom && !data.dateTo) || (!data.dateFrom && data.dateTo)),
  { message: "dateFrom and dateTo must both be provided or both omitted" },
).refine(
  (data) => !(data.departureDate && data.dateFrom),
  { message: "Cannot use both departureDate and dateFrom (choose one mode)" },
).refine(
  (data) => (data.departureDayOfWeek === undefined && data.returnDayOfWeek === undefined) || !!data.dateFrom,
  { message: "departureDayOfWeek/returnDayOfWeek require dateFrom/dateTo" },
).refine(
  (data) => !(data.dateFrom && data.dateTo && data.dateFrom > data.dateTo),
  { message: "dateFrom must be before or equal to dateTo" },
).refine(
  (data) => {
    if (data.searchMode !== "destination") return true;
    if (!data.destinationAirportCodes || data.destinationAirportCodes.length === 0) {
      return false;
    }
    if (!data.dateFrom || !data.dateTo) return false;
    const datePairs = generateDatePairs(
      data.dateFrom,
      data.dateTo,
      data.departureDayOfWeek,
      data.returnDayOfWeek,
    );
    return data.destinationAirportCodes.length * datePairs.length <= 4000;
  },
  { message: "destination mode requires destinationAirportCodes, dateFrom/dateTo, and max 4000 combinations" },
);

export const airportQuerySchema = z.object({
  q: z.string().min(1).max(50),
});
