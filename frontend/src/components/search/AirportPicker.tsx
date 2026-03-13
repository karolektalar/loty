import { useState } from "react"
import { Check, ChevronsUpDown, Plane } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useAirportSearch } from "@/hooks/useAirports"
import type { AirportInfo } from "@loty/shared"

interface AirportPickerProps {
  value: AirportInfo | null
  onChange: (airport: AirportInfo | null) => void
  placeholder?: string
}

export function AirportPicker({ value, onChange, placeholder = "Wybierz lotnisko" }: AirportPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const { data } = useAirportSearch(query)
  const airports = data?.data || []

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full h-12 justify-between text-left font-normal border-input hover:bg-muted/50"
        >
          <div className="flex items-center gap-2.5">
            <Plane className="h-4 w-4 text-muted-foreground shrink-0" />
            {value ? (
              <span>
                <span className="font-mono font-bold text-primary">{value.code}</span>
                <span className="text-muted-foreground"> — </span>
                <span>{value.city}</span>
              </span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Szukaj lotniska..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-[300px]">
            <CommandEmpty>Nie znaleziono lotniska.</CommandEmpty>
            <CommandGroup>
              {airports.map((airport: AirportInfo) => (
                <CommandItem
                  key={airport.code}
                  value={airport.code}
                  onSelect={() => {
                    onChange(airport.code === value?.code ? null : airport)
                    setOpen(false)
                  }}
                  className="flex items-center gap-3 px-3 py-2.5"
                >
                  <Check
                    className={cn(
                      "h-4 w-4 shrink-0",
                      value?.code === airport.code ? "opacity-100 text-primary" : "opacity-0"
                    )}
                  />
                  <span className="font-mono font-bold text-sm text-primary">{airport.code}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm">{airport.city}, {airport.country}</div>
                    <div className="text-xs text-muted-foreground truncate">{airport.name}</div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
