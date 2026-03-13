import { RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSearchStore } from "@/stores/search"

const stopOptions = [
  { value: 0, label: "Bezpośrednie" },
  { value: 1, label: "Max 1" },
  { value: 2, label: "Max 2" },
]

const sortOptions = [
  { value: "price" as const, label: "Cena" },
  { value: "duration" as const, label: "Czas" },
  { value: "stops" as const, label: "Przesiadki" },
  { value: "airline" as const, label: "Linia" },
]

export function FlightFilters() {
  const {
    filters,
    setMaxStops,
    setSortBy,
    setSortOrder,
    setBestPerDestination,
    resetFilters,
  } = useSearchStore()

  const { maxStops, sortBy, sortOrder, bestPerDestination } = filters

  return (
    <div className="space-y-6">
      {/* Best per destination */}
      <div>
        <button
          onClick={() => setBestPerDestination(!bestPerDestination)}
          className={cn(
            "w-full rounded-xl border px-4 py-3 text-left text-sm transition-all",
            bestPerDestination
              ? "border-primary/20 bg-primary/5 text-primary"
              : "border-border bg-card text-muted-foreground hover:border-primary/10"
          )}
        >
          <div className="font-medium">Najlepsza cena na destynację</div>
          <div className="text-xs mt-0.5 opacity-70">Pokaż tylko najtańszy lot per miasto</div>
        </button>
      </div>

      {/* Stops */}
      <div>
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
          Przesiadki
        </label>
        <div className="flex flex-wrap gap-1.5">
          {stopOptions.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setMaxStops(maxStops === value ? null : value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                maxStops === value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
          Sortowanie
        </label>
        <div className="flex flex-wrap gap-1.5">
          {sortOptions.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => {
                if (sortBy === value) {
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                } else {
                  setSortBy(value)
                  setSortOrder("asc")
                }
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors inline-flex items-center gap-1",
                sortBy === value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {label}
              {sortBy === value && (
                <span className="text-[10px]">{sortOrder === "asc" ? "↑" : "↓"}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Airlines — placeholder section, populated from available flights */}
      {/* Note: To fully implement, ResultsPage would need to pass available airlines to this component.
          For now, the store supports airlines filtering via setAirlines/filters.airlines. */}

      {/* Reset */}
      <button
        onClick={resetFilters}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <RotateCcw className="h-3 w-3" />
        Resetuj filtry
      </button>
    </div>
  )
}
