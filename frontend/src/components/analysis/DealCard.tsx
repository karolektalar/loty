import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { FlightRecommendation } from "@loty/shared"

const ratingConfig = {
  excellent: { bg: "bg-emerald-500/10", text: "text-emerald-600", bar: "bg-emerald-500", label: "Świetna" },
  good: { bg: "bg-primary/10", text: "text-primary", bar: "bg-primary", label: "Dobra" },
  fair: { bg: "bg-amber-500/10", text: "text-amber-600", bar: "bg-amber-500", label: "OK" },
  expensive: { bg: "bg-red-500/10", text: "text-red-600", bar: "bg-red-500", label: "Droga" },
}

interface DealCardProps {
  recommendation: FlightRecommendation
}

export function DealCard({ recommendation: rec }: DealCardProps) {
  const rating = ratingConfig[rec.priceRating as keyof typeof ratingConfig] || ratingConfig.fair

  return (
    <Card className="border-border/50 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/5">
      <CardContent className="p-5">
        {/* Rank + Destination */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-gradient-indigo font-display text-2xl font-bold">#{rec.rank}</span>
            <h4 className="font-display font-bold text-lg mt-0.5">{rec.destinationCity}</h4>
            <div className="text-sm text-muted-foreground">{rec.airline}</div>
          </div>
          <Badge className={`${rating.bg} ${rating.text} border-0 font-medium`}>
            {rating.label}
          </Badge>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-mono text-2xl font-bold">{rec.price} {rec.currency}</span>
          <Badge variant="secondary" className="border-0 text-xs">
            {rec.stops === 0 ? "Bezpośredni" : `${rec.stops} przesiad${rec.stops === 1 ? "ka" : "ki"}`}
          </Badge>
        </div>

        {/* Score bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Ocena</span>
            <span className="font-mono font-semibold">{rec.dealScore}/10</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${rating.bar}`}
              style={{ width: `${rec.dealScore * 10}%` }}
            />
          </div>
        </div>

        {/* Highlights */}
        {rec.highlights && rec.highlights.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-border/50">
            {rec.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
