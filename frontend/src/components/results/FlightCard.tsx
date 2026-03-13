import { ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatPrice, formatDuration } from "@/lib/utils"
import type { Flight } from "@loty/shared"

interface FlightCardProps {
  flight: Flight
  isBestDeal?: boolean
}

export function FlightCard({ flight, isBestDeal }: FlightCardProps) {
  return (
    <div className="group relative rounded-xl border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-md">
      {isBestDeal && (
        <div className="absolute -top-2.5 left-4">
          <Badge className="bg-gradient-indigo text-white border-0 shadow-sm text-xs">
            Najlepsza cena
          </Badge>
        </div>
      )}

      {/* Top row: destination + airline + stops */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-base">{flight.destinationCity}</span>
            <span className="font-mono text-xs text-primary font-bold">{flight.destinationAirportCode}</span>
          </div>
          {flight.destinationCountry && (
            <span className="text-xs text-muted-foreground">{flight.destinationCountry}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{flight.airline}</span>
          <Badge
            variant="secondary"
            className={
              flight.stops === 0
                ? "bg-success/10 text-success border-0"
                : "bg-muted text-muted-foreground border-0"
            }
          >
            {flight.stops === 0 ? "Bezpośredni" : `${flight.stops} przesiad${flight.stops === 1 ? "ka" : "ki"}`}
          </Badge>
        </div>
      </div>

      {/* Timeline */}
      {(flight.departureTime || flight.arrivalTime) && (
        <div className="flex items-center gap-3 mb-3 py-2">
          <div className="text-center">
            <div className="font-mono text-sm font-semibold">{flight.departureTime || "—"}</div>
          </div>
          <div className="flex-1 flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <div className="flex-1 h-px bg-border" />
            {flight.stops > 0 && (
              <>
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                <div className="flex-1 h-px bg-border" />
              </>
            )}
            <div className="h-2 w-2 rounded-full bg-primary" />
          </div>
          <div className="text-center">
            <div className="font-mono text-sm font-semibold">{flight.arrivalTime || "—"}</div>
          </div>
        </div>
      )}

      {/* Dates */}
      {(flight.outboundDate || flight.returnDate) && (
        <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
          {flight.outboundDate && <span>Wylot: {flight.outboundDate}</span>}
          {flight.returnDate && <span>Powrót: {flight.returnDate}</span>}
        </div>
      )}

      {/* Bottom: price + duration + link */}
      <div className="flex items-end justify-between pt-2 border-t border-border/50">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xl font-bold">
            {formatPrice(flight.price, flight.currency)}
          </span>
          {flight.durationMinutes && (
            <span className="text-sm text-muted-foreground">
              {formatDuration(flight.durationMinutes)}
            </span>
          )}
        </div>
        {flight.bookingUrl && (
          <a
            href={flight.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
          >
            Zobacz ofertę
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  )
}
