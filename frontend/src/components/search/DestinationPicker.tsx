import { useState } from "react"
import { ChevronDown, ChevronRight, Loader2 } from "lucide-react"
import { useDestinations } from "@/hooks/useDestinations"
import { cn } from "@/lib/utils"
import type { DestinationContinent } from "@loty/shared"

interface DestinationPickerProps {
  selected: string[]
  onChange: (codes: string[]) => void
}

export function DestinationPicker({ selected, onChange }: DestinationPickerProps) {
  const { data, isLoading, isError } = useDestinations()
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8 text-muted-foreground">
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        Ładowanie destynacji...
      </div>
    )
  }

  if (isError || !data?.data) {
    return (
      <div className="text-sm text-destructive py-4">Nie udało się załadować destynacji.</div>
    )
  }

  const continents: DestinationContinent[] = data.data.continents || []

  function toggleContinent(name: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  function toggleDestination(code: string) {
    onChange(
      selected.includes(code)
        ? selected.filter((c) => c !== code)
        : [...selected, code]
    )
  }

  function toggleAllInContinent(continent: DestinationContinent) {
    const codes = continent.destinations.map((d) => d.code)
    const allSelected = codes.every((c) => selected.includes(c))
    onChange(
      allSelected
        ? selected.filter((c) => !codes.includes(c))
        : [...new Set([...selected, ...codes])]
    )
  }

  return (
    <div className="border rounded-xl overflow-hidden max-h-72 overflow-y-auto">
      {continents.map((continent) => {
        const isExpanded = expanded.has(continent.name)
        const selectedCount = continent.destinations.filter((d) => selected.includes(d.code)).length
        const total = continent.destinations.length
        const allSelected = selectedCount === total

        return (
          <div key={continent.name} className="border-b last:border-b-0">
            <button
              onClick={() => toggleContinent(continent.name)}
              className="flex items-center justify-between w-full px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="font-medium text-sm">{continent.name}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {selectedCount > 0 && (
                  <span className="text-primary font-medium">{selectedCount}/</span>
                )}
                {total}
              </span>
            </button>

            {isExpanded && (
              <div className="px-4 pb-3">
                <button
                  onClick={() => toggleAllInContinent(continent)}
                  className={cn(
                    "mb-2 text-xs font-medium transition-colors",
                    allSelected ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {allSelected ? "Odznacz wszystkie" : "Zaznacz wszystkie"}
                </button>
                <div className="grid grid-cols-3 gap-1.5">
                  {continent.destinations.map((dest) => {
                    const isSelected = selected.includes(dest.code)
                    return (
                      <button
                        key={dest.code}
                        onClick={() => toggleDestination(dest.code)}
                        className={cn(
                          "flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-all",
                          isSelected
                            ? "bg-primary/10 border border-primary/20 text-foreground"
                            : "bg-muted/50 border border-transparent hover:border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <span className="font-mono text-xs font-bold shrink-0">{dest.code}</span>
                        <span className="truncate text-xs">{dest.city}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )
      })}

      {selected.length > 0 && (
        <div className="px-4 py-2.5 bg-primary/5 text-sm text-primary font-medium">
          Wybrano {selected.length} lotnisk
        </div>
      )}
    </div>
  )
}
