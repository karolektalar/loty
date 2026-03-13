import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useDestinations } from "@/hooks/useDestinations";

interface DestinationPickerProps {
  selected: string[];
  onChange: (codes: string[]) => void;
}

export function DestinationPicker({ selected, onChange }: DestinationPickerProps) {
  const { data, isLoading, isError } = useDestinations();
  const [expandedContinents, setExpandedContinents] = useState<Set<string>>(new Set());

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Ladowanie destynacji...</p>;
  }

  if (isError) {
    return <p className="text-sm text-destructive">Nie udalo sie zaladowac destynacji. Sprobuj odswiezyc strone.</p>;
  }

  const continents = data?.data?.continents ?? [];

  const toggleContinent = (name: string) => {
    setExpandedContinents((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleDestination = (code: string) => {
    if (selected.includes(code)) {
      onChange(selected.filter((c) => c !== code));
    } else {
      onChange([...selected, code]);
    }
  };

  const toggleAllInContinent = (continentName: string) => {
    const continent = continents.find((c) => c.name === continentName);
    if (!continent) return;

    const codes = continent.destinations.map((d) => d.code);
    const allSelected = codes.every((c) => selected.includes(c));

    if (allSelected) {
      onChange(selected.filter((c) => !codes.includes(c)));
    } else {
      const newSelected = new Set([...selected, ...codes]);
      onChange(Array.from(newSelected));
    }
  };

  return (
    <div className="space-y-1">
      <div className="max-h-64 overflow-y-auto border rounded-md p-2 space-y-1">
        {continents.map((continent) => {
          const codes = continent.destinations.map((d) => d.code);
          const selectedCount = codes.filter((c) => selected.includes(c)).length;
          const allSelected = selectedCount === codes.length;
          const isExpanded = expandedContinents.has(continent.name);

          return (
            <div key={continent.name}>
              <div className="flex items-center gap-2 py-1 px-1 hover:bg-muted/50 rounded cursor-pointer">
                <button
                  type="button"
                  onClick={() => toggleContinent(continent.name)}
                  className="flex items-center gap-1 flex-1 text-sm font-medium text-left"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {continent.name}
                  {selectedCount > 0 && (
                    <span className="text-xs text-muted-foreground ml-1">
                      ({selectedCount}/{codes.length})
                    </span>
                  )}
                </button>
                <label className="flex items-center gap-1 text-xs text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => toggleAllInContinent(continent.name)}
                    className="rounded"
                  />
                  Wszystkie
                </label>
              </div>

              {isExpanded && (
                <div className="ml-5 grid grid-cols-2 gap-x-4 gap-y-0.5 py-1">
                  {continent.destinations.map((dest) => (
                    <label
                      key={dest.code}
                      className="flex items-center gap-1.5 py-0.5 text-sm cursor-pointer hover:text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(dest.code)}
                        onChange={() => toggleDestination(dest.code)}
                        className="rounded"
                      />
                      <span className="font-mono text-xs text-muted-foreground">{dest.code}</span>
                      <span className="truncate">
                        {dest.city}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Wybrano {selected.length} lotnisk
      </p>
    </div>
  );
}
