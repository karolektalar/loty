export interface Flight {
  id: string;
  searchId: string;
  destinationAirportCode: string;
  destinationCity: string;
  destinationCountry: string | null;
  airline: string;
  price: number;
  currency: string;
  departureTime: string | null;
  arrivalTime: string | null;
  durationMinutes: number | null;
  stops: number;
  stopCities: string[] | null;
  outboundDate: string | null;
  returnDate: string | null;
  bookingUrl: string | null;
  createdAt: string;
}

export interface ScrapedFlight {
  destinationCity: string;
  destinationCountry?: string;
  destinationAirportCode?: string;
  airline: string;
  price: number;
  currency: string;
  departureTime?: string;
  arrivalTime?: string;
  durationMinutes?: number;
  stops: number;
  stopCities?: string[];
  outboundDate?: string;
  returnDate?: string;
  bookingUrl?: string;
}
