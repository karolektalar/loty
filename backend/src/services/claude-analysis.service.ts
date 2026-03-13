import Anthropic from "@anthropic-ai/sdk";
import type { FlightRecommendation } from "@loty/shared";

interface AnalysisResult {
  summary: string;
  recommendations: FlightRecommendation[];
  cheapestDestinations: { city: string; price: number; currency: string }[];
  bestValueDestinations: { city: string; price: number; durationMinutes: number; score: number }[];
  inputTokens: number;
  outputTokens: number;
  modelUsed: string;
}

interface FlightData {
  destinationCity: string;
  airline: string;
  price: number;
  currency: string;
  stops: number;
  durationMinutes?: number;
}

export class ClaudeAnalysisService {
  private client: Anthropic;
  private model = "claude-sonnet-4-20250514";

  constructor() {
    this.client = new Anthropic();
  }

  async analyzeFlights(
    originCode: string,
    flights: FlightData[],
  ): Promise<AnalysisResult> {
    const flightsSummary = flights
      .map(
        (f) =>
          `${f.destinationCity}: ${(f.price / 100).toFixed(2)} ${f.currency}, ${f.airline}, ${f.stops} stop(s)${f.durationMinutes ? `, ${Math.floor(f.durationMinutes / 60)}h${f.durationMinutes % 60}m` : ""}`
      )
      .join("\n");

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: `You are a flight deals analyst. Analyze the available flights and provide recommendations in JSON format.
Your response must be ONLY valid JSON with this exact structure:
{
  "summary": "Markdown formatted analysis summary (2-3 paragraphs in Polish)",
  "recommendations": [
    {
      "rank": 1,
      "destinationCity": "City Name",
      "airline": "Airline Name",
      "price": 12345,
      "currency": "PLN",
      "dealScore": 8,
      "priceRating": "excellent",
      "highlights": ["Short highlight 1", "Short highlight 2"],
      "durationMinutes": 120,
      "stops": 0
    }
  ],
  "cheapestDestinations": [
    {"city": "City Name", "price": 12345, "currency": "PLN"}
  ],
  "bestValueDestinations": [
    {"city": "City Name", "price": 12345, "durationMinutes": 120, "score": 8.5}
  ]
}

Rules:
- Prices are in grosze/cents (integer). Display raw values as provided.
- recommendations: top 10 deals, sorted by dealScore (1-10, 10 = best)
- priceRating: "excellent" (<25th percentile), "good" (<50th), "fair" (<75th), "expensive" (>75th)
- cheapestDestinations: 5 cheapest unique destinations
- bestValueDestinations: 5 best value (considering price, duration, stops), score 1-10
- Write the summary in Polish language
- highlights should be short, specific phrases`,
      messages: [
        {
          role: "user",
          content: `Analyze these flights departing from ${originCode}:\n\n${flightsSummary}`,
        },
      ],
    });

    const content = response.content[0];
    if (!content || content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    const parsed = JSON.parse(content.text) as {
      summary: string;
      recommendations: FlightRecommendation[];
      cheapestDestinations: { city: string; price: number; currency: string }[];
      bestValueDestinations: { city: string; price: number; durationMinutes: number; score: number }[];
    };

    return {
      summary: parsed.summary,
      recommendations: parsed.recommendations,
      cheapestDestinations: parsed.cheapestDestinations,
      bestValueDestinations: parsed.bestValueDestinations,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      modelUsed: this.model,
    };
  }
}
