import { Link } from "react-router-dom"
import { Plane, Loader2, ChevronRight, Search } from "lucide-react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useHistory } from "@/hooks/useHistory"
import { cn } from "@/lib/utils"
import type { FlightSearch } from "@loty/shared"

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: "bg-muted text-muted-foreground", label: "Oczekuje" },
  scraping: { color: "bg-primary/10 text-primary", label: "Szukam" },
  analyzing: { color: "bg-violet-500/10 text-violet-600", label: "Analizuję" },
  completed: { color: "bg-success/10 text-success", label: "Zakończono" },
  failed: { color: "bg-destructive/10 text-destructive", label: "Błąd" },
}

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function HistoryPage() {
  const { data, isLoading } = useHistory()
  const searches: FlightSearch[] = data?.data || []

  return (
    <motion.div variants={{ animate: { transition: { staggerChildren: 0.05 } } }} initial="initial" animate="animate">
      <motion.div variants={fadeUp} className="mb-8">
        <h1 className="font-display text-2xl font-bold tracking-tight">Historia wyszukiwań</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {searches.length > 0 ? `${searches.length} wyszukiwań` : "Brak wyszukiwań"}
        </p>
      </motion.div>

      {isLoading && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
          Ładowanie...
        </div>
      )}

      {!isLoading && searches.length === 0 && (
        <motion.div variants={fadeUp} className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Plane className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-display font-bold text-lg mb-1">Brak wyszukiwań</h3>
          <p className="text-muted-foreground text-sm mb-6">Rozpocznij wyszukiwanie lotów, aby zobaczyć historię.</p>
          <Button asChild className="bg-gradient-indigo text-white hover:opacity-90 rounded-full px-6">
            <Link to="/">
              <Search className="h-4 w-4 mr-2" />
              Szukaj lotów
            </Link>
          </Button>
        </motion.div>
      )}

      <div className="space-y-2">
        {searches.map((search) => {
          const status = statusConfig[search.status] ?? statusConfig.pending
          if (!status) return null

          return (
            <motion.div key={search.id} variants={fadeUp}>
              <Link
                to={`/search/${search.id}`}
                className="group flex items-center gap-4 rounded-xl border border-l-4 border-l-transparent bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm hover:border-l-primary"
              >
                {/* Origin */}
                <div className="flex items-center gap-2 min-w-[140px]">
                  <span className="font-mono text-lg font-bold text-primary">{search.originAirportCode}</span>
                  <Plane className="h-3.5 w-3.5 text-muted-foreground" />
                  {search.destinationAirportCodes && search.destinationAirportCodes.length > 0 ? (
                    <div className="flex gap-1">
                      {search.destinationAirportCodes.slice(0, 3).map((code) => (
                        <span key={code} className="font-mono text-xs bg-muted rounded px-1.5 py-0.5">{code}</span>
                      ))}
                      {search.destinationAirportCodes.length > 3 && (
                        <span className="text-xs text-muted-foreground">+{search.destinationAirportCodes.length - 3}</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {search.departureDate || search.dateFrom}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 flex items-center gap-4 text-sm text-muted-foreground">
                  {(search.dateFrom || search.departureDate) && (
                    <span>{search.dateFrom || search.departureDate} — {search.dateTo || search.returnDate}</span>
                  )}
                  {search.flightCount > 0 && (
                    <span>{search.flightCount} lotów</span>
                  )}
                  <span className="text-xs">
                    {new Date(search.createdAt).toLocaleString("pl-PL", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {/* Status + arrow */}
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className={cn("border-0 font-medium text-xs", status.color)}>
                    {status.label}
                  </Badge>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
