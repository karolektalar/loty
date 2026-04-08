import { useParams } from "react-router-dom"
import { Loader2, CheckCircle2, AlertCircle, Search, Brain, Plane, Hotel } from "lucide-react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { FlightTable } from "./FlightTable"
import { FlightFilters } from "./FlightFilters"
import { HotelTable } from "./HotelTable"
import { AnalysisPanel } from "@/components/analysis/AnalysisPanel"
import { useSearch, useFlights, useHotels } from "@/hooks/useSearch"
import { useSearchStore } from "@/stores/search"
import { cn } from "@/lib/utils"
import { useState } from "react"

const statusConfig = {
  pending: { color: "bg-muted text-muted-foreground", icon: Loader2, label: "Oczekuje", animate: true },
  scraping: { color: "bg-primary/10 text-primary", icon: Search, label: "Szukam lotów", animate: true },
  scraping_hotels: { color: "bg-amber-500/10 text-amber-600", icon: Hotel, label: "Szukam hoteli...", animate: true },
  analyzing: { color: "bg-violet-500/10 text-violet-600", icon: Brain, label: "Analizuję", animate: true },
  completed: { color: "bg-success/10 text-success", icon: CheckCircle2, label: "Zakończono", animate: false },
  failed: { color: "bg-destructive/10 text-destructive", icon: AlertCircle, label: "Błąd", animate: false },
}

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function ResultsPage() {
  const { id } = useParams<{ id: string }>()
  const { data: searchResponse, isLoading } = useSearch(id)
  const searchData = searchResponse?.data
  const [activeTab, setActiveTab] = useState<"flights" | "hotels" | "analysis">("flights")

  const { filters, setPage } = useSearchStore()

  const { data: flightsResponse } = useFlights(
    id,
    {
      limit: filters.pageSize,
      offset: filters.page * filters.pageSize,
      bestPerDestination: filters.bestPerDestination,
    },
    searchData?.flightCount ?? 0
  )

  const { data: hotelsResponse } = useHotels(
    id,
    { limit: 50, offset: 0 },
    searchData?.hotelCount ?? 0
  )

  const flights = flightsResponse?.data ?? []
  const totalFlights = (flightsResponse as any)?.total ?? 0
  const hotelsList = hotelsResponse?.data ?? []
  const totalHotels = (hotelsResponse as any)?.total ?? 0
  const hasHotels = (searchData?.hotelCount ?? 0) > 0 || searchData?.hotelFilters?.enabled

  if (isLoading) {
    return (
      <motion.div {...fadeUp} className="space-y-4 py-12">
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Skeleton className="h-48 rounded-xl" />
          <div className="lg:col-span-3 space-y-3">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        </div>
      </motion.div>
    )
  }

  if (!searchData) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Nie znaleziono wyszukiwania.
      </div>
    )
  }

  const status = statusConfig[searchData.status] || statusConfig.pending
  const StatusIcon = status.icon

  const progress =
    searchData.status === "completed" ? 100
    : searchData.status === "failed" ? 100
    : searchData.status === "analyzing" ? 85
    : searchData.status === "scraping_hotels" ? 70
    : searchData.status === "scraping"
      ? searchData.totalPairs > 0
        ? 10 + Math.round((searchData.scrapedPairs / searchData.totalPairs) * 55)
        : 40
    : 10

  const isCompleted = searchData.status === "completed"
  const isFailed = searchData.status === "failed"

  return (
    <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.05 } } }}>
      {/* Progress bar */}
      {!isCompleted && !isFailed && (
        <div className="fixed top-14 left-0 right-0 z-40 h-1 bg-muted">
          <div
            className="h-full bg-gradient-indigo transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <motion.div variants={fadeUp} className="space-y-6">
        {/* Status card */}
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-lg text-primary">{searchData.originAirportCode}</span>
                  <Plane className="h-4 w-4 text-muted-foreground" />
                  {searchData.destinationAirportCodes ? (
                    <span className="text-sm text-muted-foreground">
                      {searchData.destinationAirportCodes.length} destynacji
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {searchData.departureDate || searchData.dateFrom} — {searchData.returnDate || searchData.dateTo}
                    </span>
                  )}
                </div>
                {searchData.passengers > 1 && (
                  <span className="text-xs text-muted-foreground">{searchData.passengers} pasażerów</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {searchData.flightCount > 0 && (
                  <span className="text-sm text-muted-foreground">{searchData.flightCount} lotów</span>
                )}
                <Badge variant="secondary" className={cn("border-0 font-medium", status.color)}>
                  <StatusIcon className={cn("h-3.5 w-3.5 mr-1", status.animate && "animate-spin")} />
                  {status.label}
                </Badge>
              </div>
            </div>

            {/* Progress text for multi-pair */}
            {searchData.status === "scraping" && searchData.totalPairs > 1 && (
              <div className="mt-2 text-xs text-muted-foreground">
                Przeszukiwanie {searchData.scrapedPairs} z {searchData.totalPairs} kombinacji dat...
              </div>
            )}
          </CardContent>
        </Card>

        {/* Failed state */}
        {isFailed && searchData.errorMessage && (
          <div className="flex items-center gap-3 rounded-xl bg-destructive/10 px-5 py-4 text-sm text-destructive">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <div className="font-medium">Wyszukiwanie nie powiodło się</div>
              <div className="text-xs mt-0.5 opacity-80">{searchData.errorMessage}</div>
              <a href="/" className="text-xs mt-1 underline hover:opacity-80 block">Spróbuj ponownie</a>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b">
          <button
            onClick={() => setActiveTab("flights")}
            className={cn(
              "relative pb-3 text-sm font-medium transition-colors",
              activeTab === "flights" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Loty
            {totalFlights > 0 && (
              <Badge variant="secondary" className="ml-2 border-0 bg-primary/10 text-primary text-xs px-1.5 py-0">
                {totalFlights}
              </Badge>
            )}
            {activeTab === "flights" && (
              <motion.div
                layoutId="tab-underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
              />
            )}
          </button>
          {hasHotels && (
            <button
              onClick={() => setActiveTab("hotels")}
              className={cn(
                "relative pb-3 text-sm font-medium transition-colors",
                activeTab === "hotels" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Hotele
              {totalHotels > 0 && (
                <Badge variant="secondary" className="ml-2 border-0 bg-amber-500/10 text-amber-600 text-xs px-1.5 py-0">
                  {totalHotels}
                </Badge>
              )}
              {activeTab === "hotels" && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                />
              )}
            </button>
          )}
          <button
            onClick={() => isCompleted && setActiveTab("analysis")}
            disabled={!isCompleted}
            className={cn(
              "relative pb-3 text-sm font-medium transition-colors",
              activeTab === "analysis" ? "text-foreground" : "text-muted-foreground",
              !isCompleted && "opacity-50 cursor-not-allowed"
            )}
          >
            Analiza AI
            {activeTab === "analysis" && (
              <motion.div
                layoutId="tab-underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
              />
            )}
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "flights" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <div className="sticky top-20">
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <FlightFilters />
                  </CardContent>
                </Card>
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4">
              <FlightTable flights={flights} filters={filters} />

              {/* Pagination */}
              {totalFlights > filters.pageSize && (
                <div className="flex items-center justify-center gap-4 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setPage(filters.page - 1)}
                    disabled={filters.page === 0}
                  >
                    ← Poprzednia
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {filters.page * filters.pageSize + 1}–
                    {Math.min((filters.page + 1) * filters.pageSize, totalFlights)} z {totalFlights}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setPage(filters.page + 1)}
                    disabled={(filters.page + 1) * filters.pageSize >= totalFlights}
                  >
                    Następna →
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "hotels" && (
          <HotelTable hotels={hotelsList} />
        )}

        {activeTab === "analysis" && isCompleted && (
          <AnalysisPanel searchId={id!} isCompleted={isCompleted} />
        )}
      </motion.div>
    </motion.div>
  )
}
