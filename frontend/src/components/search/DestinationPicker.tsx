import { useState } from "react"
import { ChevronDown, ChevronRight, Loader2, Check } from "lucide-react"
import { useDestinations } from "@/hooks/useDestinations"
import { cn } from "@/lib/utils"
import type { DestinationContinent } from "@loty/shared"

interface DestinationPickerProps {
  selected: string[]
  onChange: (codes: string[]) => void
}

function Checkbox({ checked, indeterminate }: { checked: boolean; indeterminate?: boolean }) {
  return (
    <div
      className={cn(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
        checked || indeterminate
          ? "bg-primary border-primary"
          : "border-muted-foreground/40 bg-background"
      )}
    >
      {checked && <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />}
      {indeterminate && !checked && (
        <div className="h-0.5 w-2 rounded-full bg-primary-foreground" />
      )}
    </div>
  )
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

  const allCodes = continents.flatMap((c) => c.destinations.map((d) => d.code))
  const allSelected = allCodes.length > 0 && allCodes.every((c) => selected.includes(c))

  return (
    <div className="border rounded-xl overflow-hidden max-h-80 overflow-y-auto">
      <div className="px-4 py-2.5 border-b bg-muted/30">
        <button
          onClick={() => onChange(allSelected ? [] : allCodes)}
          className="text-xs font-medium text-primary hover:underline"
        >
          {allSelected ? "Odznacz wszystkie" : "Zaznacz wszystkie"}
        </button>
      </div>
      {continents.map((continent) => {
        const isExpanded = expanded.has(continent.name)
        const codes = continent.destinations.map((d) => d.code)
        const selectedCount = codes.filter((c) => selected.includes(c)).length
        const total = continent.destinations.length
        const allSelected = selectedCount === total
        const someSelected = selectedCount > 0 && !allSelected

        return (
          <div key={continent.name} className="border-b last:border-b-0">
            <div className="flex items-center gap-1 px-4 py-3 hover:bg-muted/50 transition-colors">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleAllInContinent(continent)
                }}
                className="shrink-0"
              >
                <Checkbox checked={allSelected} indeterminate={someSelected} />
              </button>
              <button
                onClick={() => toggleContinent(continent.name)}
                className="flex items-center justify-between flex-1 min-w-0"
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
            </div>

            {isExpanded && (
              <div className="px-4 pb-3">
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
                        <Checkbox checked={isSelected} />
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
