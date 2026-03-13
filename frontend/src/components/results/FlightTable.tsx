import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDuration } from "@/lib/utils";
import { useSearchStore } from "@/stores/search";
import type { Flight } from "@loty/shared";

interface FlightTableProps {
  flights: Flight[];
}

export function FlightTable({ flights }: FlightTableProps) {
  const { filters } = useSearchStore();
  const compact = filters.bestPerDestination;

  if (flights.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Brak lotow pasujacych do filtrow
      </div>
    );
  }

  if (compact) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left p-3 font-medium">Destynacja</th>
              <th className="text-right p-3 font-medium">Cena</th>
              <th className="text-center p-3 font-medium">Link</th>
            </tr>
          </thead>
          <tbody>
            {flights.map((flight) => (
              <tr key={flight.id} className="border-b hover:bg-muted/50 transition-colors">
                <td className="p-3">
                  <span className="font-medium">{flight.destinationCity}</span>
                  {flight.destinationCountry && (
                    <span className="text-muted-foreground"> ({flight.destinationCountry})</span>
                  )}
                  <span className="text-xs text-muted-foreground font-mono ml-2">
                    {flight.destinationAirportCode}
                  </span>
                </td>
                <td className="p-3 text-right font-medium">
                  {formatPrice(flight.price, flight.currency)}
                </td>
                <td className="p-3 text-center">
                  {flight.bookingUrl ? (
                    <a
                      href={flight.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline text-xs"
                    >
                      Szukaj
                    </a>
                  ) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-3 font-medium">Destynacja</th>
            <th className="text-left p-3 font-medium">Linia lotnicza</th>
            <th className="text-right p-3 font-medium">Cena</th>
            <th className="text-center p-3 font-medium">Przesiadki</th>
            <th className="text-right p-3 font-medium">Czas lotu</th>
            <th className="text-left p-3 font-medium">Data</th>
            <th className="text-center p-3 font-medium">Link</th>
          </tr>
        </thead>
        <tbody>
          {flights.map((flight) => (
            <tr key={flight.id} className="border-b hover:bg-muted/50 transition-colors">
              <td className="p-3">
                <div className="font-medium">{flight.destinationCity}</div>
                {flight.destinationCountry && (
                  <div className="text-xs text-muted-foreground">
                    {flight.destinationCountry}
                  </div>
                )}
                <div className="text-xs text-muted-foreground font-mono">
                  {flight.destinationAirportCode}
                </div>
              </td>
              <td className="p-3">{flight.airline}</td>
              <td className="p-3 text-right font-medium">
                {formatPrice(flight.price, flight.currency)}
              </td>
              <td className="p-3 text-center">
                <Badge variant={flight.stops === 0 ? "default" : "secondary"}>
                  {flight.stops === 0 ? "Bezposredni" : `${flight.stops} przesiadki`}
                </Badge>
              </td>
              <td className="p-3 text-right text-muted-foreground">
                {flight.durationMinutes ? formatDuration(flight.durationMinutes) : "-"}
              </td>
              <td className="p-3 text-muted-foreground text-xs">
                {flight.outboundDate && <div>Wylot: {flight.outboundDate}</div>}
                {flight.returnDate && <div>Powrot: {flight.returnDate}</div>}
              </td>
              <td className="p-3 text-center">
                {flight.bookingUrl ? (
                  <a
                    href={flight.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline text-xs"
                  >
                    Szukaj
                  </a>
                ) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
