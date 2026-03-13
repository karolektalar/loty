import { ExternalLink } from "lucide-react"
import { FlightCard } from "./FlightCard"
import { formatPrice } from "@/lib/utils"
import type { Flight } from "@loty/shared"

interface FlightTableProps {
  flights: Flight[]
  filters: {
    bestPerDestination: boolean
    sortBy: string
  }
}

export function FlightTable({ flights, filters }: FlightTableProps) {
  if (flights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <p className="text-sm">Brak lotów pasujących do filtrów</p>
      </div>
    )
  }

  // Find cheapest flight for "best deal" badge
  const cheapestPrice = Math.min(...flights.map((f) => f.price))

  if (filters.bestPerDestination) {
    // Compact grid mode
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {flights.map((flight) => (
          <div
            key={flight.id}
            className="flex items-center justify-between rounded-xl border bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm"
          >
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold">{flight.destinationCity}</span>
              <span className="font-mono text-xs text-primary font-bold">{flight.destinationAirportCode}</span>
              {flight.destinationCountry && (
                <span className="text-xs text-muted-foreground">{flight.destinationCountry}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-lg">{formatPrice(flight.price, flight.currency)}</span>
              {flight.bookingUrl && (
                <a
                  href={flight.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Full card mode
  return (
    <div className="space-y-3">
      {flights.map((flight) => (
        <FlightCard
          key={flight.id}
          flight={flight}
          isBestDeal={flight.price === cheapestPrice}
        />
      ))}
    </div>
  )
}
