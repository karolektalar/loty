import { Button } from "@/components/ui/button";
import { useSearchStore } from "@/stores/search";

export function FlightFilters() {
  const {
    filters,
    setMaxStops,
    setSortBy,
    setSortOrder,
    setBestPerDestination,
    resetFilters,
  } = useSearchStore();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Filtry</h3>
        <Button variant="ghost" size="sm" onClick={resetFilters}>
          Resetuj
        </Button>
      </div>

      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.bestPerDestination}
            onChange={(e) => setBestPerDestination(e.target.checked)}
            className="rounded"
          />
          <span className="text-sm">Najlepsza cena na destynacje</span>
        </label>
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">
          Max przesiadki
        </label>
        <div className="flex gap-1">
          {[0, 1, 2].map((s) => (
            <Button
              key={s}
              variant={filters.maxStops === s ? "default" : "outline"}
              size="sm"
              onClick={() => setMaxStops(filters.maxStops === s ? null : s)}
            >
              {s === 0 ? "Bezposrednie" : `${s}`}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">
          Sortuj wg
        </label>
        <div className="flex gap-1 flex-wrap">
          {([
            ["price", "Cena"],
            ["duration", "Czas"],
            ["stops", "Przesiadki"],
            ["airline", "Linia"],
          ] as const).map(([key, label]) => (
            <Button
              key={key}
              variant={filters.sortBy === key ? "default" : "outline"}
              size="sm"
              onClick={() => {
                if (filters.sortBy === key) {
                  setSortOrder(filters.sortOrder === "asc" ? "desc" : "asc");
                } else {
                  setSortBy(key);
                  setSortOrder("asc");
                }
              }}
            >
              {label}
              {filters.sortBy === key && (filters.sortOrder === "asc" ? " ^" : " v")}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
