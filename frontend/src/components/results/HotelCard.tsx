import { ExternalLink, MapPin, Coffee, Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatPrice } from "@/lib/utils"
import type { Hotel } from "@loty/shared"

interface HotelCardProps {
  hotel: Hotel
}

function ratingColor(rating: number): string {
  if (rating >= 9) return "bg-success/10 text-success"
  if (rating >= 8) return "bg-blue-500/10 text-blue-600"
  if (rating >= 7) return "bg-amber-500/10 text-amber-600"
  return "bg-muted text-muted-foreground"
}

export function HotelCard({ hotel }: HotelCardProps) {
  const rating = hotel.rating != null ? hotel.rating / 10 : null

  return (
    <div className="group relative rounded-xl border bg-card overflow-hidden transition-all hover:border-primary/20 hover:shadow-md">
      <div className="flex">
        {/* Image */}
        {hotel.imageUrl && (
          <div className="w-40 h-full shrink-0">
            <img
              src={hotel.imageUrl}
              alt={hotel.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex-1 p-4 min-w-0">
          {/* Top: name + stars + rating */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base truncate">{hotel.name}</span>
                {hotel.stars && (
                  <span className="text-amber-500 text-xs shrink-0 flex items-center gap-0.5">
                    {Array.from({ length: hotel.stars }, (_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                <span>{hotel.destinationCity}</span>
                {hotel.destinationCountry && (
                  <>
                    <span>·</span>
                    <span>{hotel.destinationCountry}</span>
                  </>
                )}
              </div>
            </div>
            {rating != null && (
              <Badge variant="secondary" className={`border-0 font-bold text-sm shrink-0 ${ratingColor(rating)}`}>
                {rating.toFixed(1)}
              </Badge>
            )}
          </div>

          {/* Info row */}
          <div className="flex items-center gap-3 mb-3 text-xs text-muted-foreground">
            {hotel.distanceFromCenter && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {hotel.distanceFromCenter}
              </span>
            )}
            {hotel.breakfastIncluded && (
              <Badge variant="secondary" className="bg-success/10 text-success border-0 text-xs py-0">
                <Coffee className="h-3 w-3 mr-1" />
                Śniadanie
              </Badge>
            )}
            {hotel.reviewCount != null && (
              <span>{hotel.reviewCount.toLocaleString()} opinii</span>
            )}
          </div>

          {/* Dates */}
          {(hotel.checkInDate || hotel.checkOutDate) && (
            <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
              {hotel.checkInDate && <span>Zameldowanie: {hotel.checkInDate}</span>}
              {hotel.checkOutDate && <span>Wymeldowanie: {hotel.checkOutDate}</span>}
            </div>
          )}

          {/* Bottom: price + link */}
          <div className="flex items-end justify-between pt-2 border-t border-border/50">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold">
                {formatPrice(hotel.totalPrice, hotel.currency)}
              </span>
              <span className="text-xs text-muted-foreground">
                łącznie ({formatPrice(hotel.pricePerNight, hotel.currency)}/noc)
              </span>
            </div>
            {hotel.bookingUrl && (
              <a
                href={hotel.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
              >
                Zobacz na Booking.com
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
