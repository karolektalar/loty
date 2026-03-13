import { useParams } from "react-router-dom";
import { Loader2, AlertCircle, CheckCircle2, Search, Brain } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FlightTable } from "./FlightTable";
import { FlightFilters } from "./FlightFilters";
import { AnalysisPanel } from "@/components/analysis/AnalysisPanel";
import { useSearch, useFlights } from "@/hooks/useSearch";
import { useSearchStore } from "@/stores/search";

const DAY_NAMES: Record<number, string> = {
  0: "Nd", 1: "Pn", 2: "Wt", 3: "Sr", 4: "Cz", 5: "Pt", 6: "So",
};

const statusConfig = {
  pending: { label: "Oczekiwanie", icon: Loader2, color: "bg-gray-100 text-gray-800", animate: true },
  scraping: { label: "Wyszukiwanie lotow", icon: Search, color: "bg-blue-100 text-blue-800", animate: true },
  analyzing: { label: "Analiza AI", icon: Brain, color: "bg-purple-100 text-purple-800", animate: true },
  completed: { label: "Zakonczone", icon: CheckCircle2, color: "bg-green-100 text-green-800", animate: false },
  failed: { label: "Blad", icon: AlertCircle, color: "bg-red-100 text-red-800", animate: false },
};

export function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useSearch(id);
  const searchData = data?.data;
  const { filters, setPage } = useSearchStore();

  const flightsQuery = useFlights(
    id,
    {
      limit: filters.pageSize,
      offset: filters.page * filters.pageSize,
      bestPerDestination: filters.bestPerDestination,
    },
    searchData?.flightCount ?? 0,
  );

  const flights = flightsQuery.data?.data ?? [];
  const totalFlights = flightsQuery.data?.total ?? 0;

  if (isLoading || !searchData) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const status = statusConfig[searchData.status];
  const StatusIcon = status.icon;
  const isCompleted = searchData.status === "completed";
  const isFailed = searchData.status === "failed";
  const isMultiPair = searchData.totalPairs > 1;

  // Progress calculation for multi-pair scraping
  const scrapeProgress = isMultiPair && searchData.status === "scraping"
    ? Math.round((searchData.scrapedPairs / searchData.totalPairs) * 100)
    : null;

  const totalPages = Math.ceil(totalFlights / filters.pageSize);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Loty z {searchData.originAirportCode}
            </CardTitle>
            <Badge className={status.color} variant="outline">
              <StatusIcon className={`h-3.5 w-3.5 mr-1 ${status.animate ? "animate-spin" : ""}`} />
              {status.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            {searchData.searchMode === "destination" && searchData.destinationAirportCodes && (
              <span>
                Lotniska: {(searchData.destinationAirportCodes as string[]).join(", ")}
              </span>
            )}
            {searchData.dateFrom ? (
              <span>Zakres: {searchData.dateFrom} - {searchData.dateTo}</span>
            ) : (
              <>
                {searchData.departureDate && (
                  <span>Wylot: {searchData.departureDate}</span>
                )}
                {searchData.returnDate && (
                  <span>Powrot: {searchData.returnDate}</span>
                )}
              </>
            )}
            {searchData.departureDayOfWeek != null && (
              <span>Dzien wylotu: {DAY_NAMES[searchData.departureDayOfWeek]}</span>
            )}
            {searchData.returnDayOfWeek != null && (
              <span>Dzien powrotu: {DAY_NAMES[searchData.returnDayOfWeek]}</span>
            )}
            {searchData.departureTimeAfter && (
              <span>Wylot po: {searchData.departureTimeAfter}</span>
            )}
            {searchData.arrivalTimeBefore && (
              <span>Przylot przed: {searchData.arrivalTimeBefore}</span>
            )}
            <span>Pasazerow: {searchData.passengers}</span>
            <span>Znaleziono lotow: {searchData.flightCount}</span>
          </div>

          {isFailed && searchData.errorMessage && (
            <div className="mt-4 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
              {searchData.errorMessage}
            </div>
          )}

          {!isCompleted && !isFailed && (
            <div className="mt-4">
              {isMultiPair && searchData.status === "scraping" && (
                <p className="text-sm text-muted-foreground mb-2">
                  Przeszukiwanie {searchData.scrapedPairs} z {searchData.totalPairs} kombinacji dat...
                </p>
              )}
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-500"
                  style={{
                    width:
                      searchData.status === "pending" ? "10%" :
                      searchData.status === "scraping"
                        ? (scrapeProgress != null ? `${Math.max(10, scrapeProgress * 0.6 + 10)}%` : "40%")
                        : searchData.status === "analyzing" ? "75%" : "100%",
                  }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {(flights.length > 0 || searchData.flightCount > 0) && (
        <Tabs defaultValue="flights">
          <TabsList>
            <TabsTrigger value="flights">
              Loty ({totalFlights})
            </TabsTrigger>
            <TabsTrigger value="analysis" disabled={!isCompleted}>
              Analiza AI
            </TabsTrigger>
          </TabsList>

          <TabsContent value="flights">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1">
                <Card>
                  <CardContent className="p-4">
                    <FlightFilters />
                  </CardContent>
                </Card>
              </div>
              <div className="lg:col-span-3">
                <Card>
                  <CardContent className="p-0">
                    <FlightTable flights={flights} />
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between px-4 py-3 border-t">
                        <span className="text-sm text-muted-foreground">
                          {filters.page * filters.pageSize + 1}-{Math.min((filters.page + 1) * filters.pageSize, totalFlights)} z {totalFlights}
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setPage(filters.page - 1)}
                            disabled={filters.page === 0}
                            className="px-3 py-1 text-sm rounded-md border disabled:opacity-50 hover:bg-muted"
                          >
                            Poprzednia
                          </button>
                          <button
                            onClick={() => setPage(filters.page + 1)}
                            disabled={filters.page >= totalPages - 1}
                            className="px-3 py-1 text-sm rounded-md border disabled:opacity-50 hover:bg-muted"
                          >
                            Nastepna
                          </button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analysis">
            {id && <AnalysisPanel searchId={id} isCompleted={isCompleted} />}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
