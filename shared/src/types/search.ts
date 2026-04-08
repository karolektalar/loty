export type SearchStatus = "pending" | "scraping" | "scraping_hotels" | "analyzing" | "completed" | "failed";
export type SearchMode = "explore" | "destination";

export interface FlightSearch {
  id: string;
  originAirportCode: string;
  searchMode: SearchMode;
  destinationAirportCodes: string[] | null;
  departureDate: string | null;
  returnDate: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  departureDayOfWeek: number | null;
  returnDayOfWeek: number | null;
  departureTimeAfter: string | null;
  arrivalTimeBefore: string | null;
  scrapedPairs: number;
  totalPairs: number;
  passengers: number;
  status: SearchStatus;
  errorMessage: string | null;
  flightCount: number;
  hotelCount: number;
  hotelFilters: { enabled: boolean; topDestinations?: number; minStars?: number; minRating?: number; maxDistanceKm?: number; breakfastIncluded?: boolean } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSearchRequest {
  originAirportCode: string;
  searchMode?: SearchMode;
  destinationAirportCodes?: string[];
  departureDate?: string;
  returnDate?: string;
  dateFrom?: string;
  dateTo?: string;
  departureDayOfWeek?: number;
  returnDayOfWeek?: number;
  departureTimeAfter?: string;
  arrivalTimeBefore?: string;
  passengers?: number;
  hotelFilters?: {
    enabled: boolean;
    topDestinations?: number;
    minStars?: number;
    minRating?: number;
    maxDistanceKm?: number;
    breakfastIncluded?: boolean;
  };
}
