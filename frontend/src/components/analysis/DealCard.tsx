import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import type { FlightRecommendation } from "@loty/shared";

interface DealCardProps {
  recommendation: FlightRecommendation;
}

const ratingColors: Record<string, string> = {
  excellent: "bg-green-100 text-green-800",
  good: "bg-blue-100 text-blue-800",
  fair: "bg-yellow-100 text-yellow-800",
  expensive: "bg-red-100 text-red-800",
};

export function DealCard({ recommendation }: DealCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold">#{recommendation.rank}</span>
              <span className="font-semibold">{recommendation.destinationCity}</span>
            </div>
            <div className="text-sm text-muted-foreground">{recommendation.airline}</div>
          </div>
          <div className="text-right">
            <div className="font-bold text-lg">
              {formatPrice(recommendation.price, recommendation.currency)}
            </div>
            <Badge className={ratingColors[recommendation.priceRating] ?? ""} variant="outline">
              {recommendation.priceRating}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary">
            Score: {recommendation.dealScore}/10
          </Badge>
          <Badge variant="secondary">
            {recommendation.stops === 0 ? "Bezposredni" : `${recommendation.stops} przesiadki`}
          </Badge>
        </div>

        {recommendation.highlights.length > 0 && (
          <ul className="text-xs text-muted-foreground space-y-0.5">
            {recommendation.highlights.map((h, i) => (
              <li key={i}>- {h}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
