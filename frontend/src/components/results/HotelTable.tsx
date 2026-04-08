import { Hotel as HotelIcon } from "lucide-react"
import { HotelCard } from "./HotelCard"
import type { Hotel } from "@loty/shared"

interface HotelTableProps {
  hotels: Hotel[]
}

export function HotelTable({ hotels }: HotelTableProps) {
  if (hotels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <HotelIcon className="h-8 w-8 mb-3 opacity-50" />
        <p className="text-sm">Brak hoteli</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {hotels.map((hotel) => (
        <HotelCard key={hotel.id} hotel={hotel} />
      ))}
    </div>
  )
}
