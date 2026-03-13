export interface FlightRecommendation {
  rank: number;
  destinationCity: string;
  airline: string;
  price: number;
  currency: string;
  dealScore: number;
  priceRating: "excellent" | "good" | "fair" | "expensive";
  highlights: string[];
  durationMinutes?: number;
  stops: number;
}

export interface AiAnalysis {
  id: string;
  searchId: string;
  modelUsed: string;
  summary: string;
  recommendations: FlightRecommendation[];
  cheapestDestinations: { city: string; price: number; currency: string }[];
  bestValueDestinations: { city: string; price: number; durationMinutes: number; score: number }[];
  inputTokens: number | null;
  outputTokens: number | null;
  createdAt: string;
}
