import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAirportSearch } from "@/hooks/useAirports";
import type { AirportInfo } from "@loty/shared";

interface AirportPickerProps {
  value: AirportInfo | null;
  onChange: (airport: AirportInfo | null) => void;
  placeholder?: string;
}

export function AirportPicker({ value, onChange, placeholder = "Wybierz lotnisko..." }: AirportPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data } = useAirportSearch(query);
  const airports = data?.data ?? [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value ? `${value.code} - ${value.city}` : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Szukaj lotniska..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>Nie znaleziono lotniska.</CommandEmpty>
            <CommandGroup>
              {airports.map((airport) => (
                <CommandItem
                  key={airport.code}
                  value={airport.code}
                  onSelect={() => {
                    onChange(airport);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value?.code === airport.code ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="font-mono font-bold mr-2">{airport.code}</span>
                  <span>{airport.city}, {airport.country}</span>
                  <span className="ml-auto text-xs text-muted-foreground truncate max-w-[150px]">
                    {airport.name}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
