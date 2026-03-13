import { Link } from "react-router-dom";
import { Loader2, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useHistory } from "@/hooks/useHistory";

const statusColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-800",
  scraping: "bg-blue-100 text-blue-800",
  analyzing: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};

export function HistoryPage() {
  const { data, isLoading } = useHistory();
  const searches = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (searches.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Brak historii wyszukiwan</h2>
        <p className="text-muted-foreground">
          Rozpocznij pierwsze wyszukiwanie lotow!
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Historia wyszukiwan</h1>
      <div className="space-y-3">
        {searches.map((search) => (
          <Link key={search.id} to={`/search/${search.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="font-mono font-bold text-lg">
                    {search.originAirportCode}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {search.dateFrom
                      ? `${search.dateFrom} - ${search.dateTo}`
                      : search.departureDate || "Dowolna data"}
                    {!search.dateFrom && search.returnDate && ` - ${search.returnDate}`}
                  </div>
                  <Badge className={statusColors[search.status] ?? ""} variant="outline">
                    {search.status}
                  </Badge>
                  {search.flightCount > 0 && (
                    <span className="text-sm text-muted-foreground">
                      {search.flightCount} lotow
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(search.createdAt).toLocaleString("pl-PL")}
                  </span>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
