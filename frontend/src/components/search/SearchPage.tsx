import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plane, Loader2, Calendar, CalendarRange, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AirportPicker } from "./AirportPicker";
import { DestinationPicker } from "./DestinationPicker";
import { useCreateSearch } from "@/hooks/useSearch";
import type { AirportInfo } from "@loty/shared";

type SearchMode = "exact" | "range" | "destination";

const MODE_TABS: { value: SearchMode; label: string; icon: typeof Calendar }[] = [
  { value: "exact", label: "Konkretne daty", icon: Calendar },
  { value: "range", label: "Zakres dat", icon: CalendarRange },
  { value: "destination", label: "Konkretne lotniska", icon: MapPin },
];

const DAY_NAMES = [
  { value: 0, label: "Niedziela" },
  { value: 1, label: "Poniedzialek" },
  { value: 2, label: "Wtorek" },
  { value: 3, label: "Sroda" },
  { value: 4, label: "Czwartek" },
  { value: 5, label: "Piatek" },
  { value: 6, label: "Sobota" },
];

function generateDatePairsPreview(
  dateFrom: string,
  dateTo: string,
  departureDayOfWeek?: number,
  returnDayOfWeek?: number,
): { departureDate: string; returnDate?: string }[] {
  if (!dateFrom || !dateTo) return [];

  if (departureDayOfWeek === undefined && returnDayOfWeek === undefined) {
    return [{ departureDate: dateFrom, returnDate: dateTo }];
  }

  const pairs: { departureDate: string; returnDate?: string }[] = [];
  const from = new Date(dateFrom + "T00:00:00");
  const to = new Date(dateTo + "T00:00:00");
  const maxReturn = new Date(to);
  maxReturn.setDate(maxReturn.getDate() + 6);

  if (departureDayOfWeek !== undefined && returnDayOfWeek === undefined) {
    const current = new Date(from);
    while (current <= to && pairs.length < 52) {
      if (current.getDay() === departureDayOfWeek) {
        pairs.push({ departureDate: fmt(current) });
      }
      current.setDate(current.getDate() + 1);
    }
    return pairs;
  }

  if (departureDayOfWeek === undefined && returnDayOfWeek !== undefined) {
    const current = new Date(from);
    while (current <= to && pairs.length < 52) {
      if (current.getDay() === returnDayOfWeek) {
        pairs.push({ departureDate: fmt(current) });
      }
      current.setDate(current.getDate() + 1);
    }
    return pairs;
  }

  const current = new Date(from);
  while (current <= to && pairs.length < 52) {
    if (current.getDay() === departureDayOfWeek) {
      const ret = new Date(current);
      ret.setDate(ret.getDate() + 1);
      while (ret.getDay() !== returnDayOfWeek && ret <= maxReturn) {
        ret.setDate(ret.getDate() + 1);
      }
      if (ret.getDay() === returnDayOfWeek) {
        pairs.push({ departureDate: fmt(current), returnDate: fmt(ret) });
      }
    }
    current.setDate(current.getDate() + 1);
  }
  return pairs;
}

function fmt(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

export function SearchPage() {
  const navigate = useNavigate();
  const createSearch = useCreateSearch();
  const [origin, setOrigin] = useState<AirportInfo | null>(null);
  const [mode, setMode] = useState<SearchMode>("exact");

  // Exact mode
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  // Range mode + destination mode
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [departureDayOfWeek, setDepartureDayOfWeek] = useState<number | undefined>(undefined);
  const [returnDayOfWeek, setReturnDayOfWeek] = useState<number | undefined>(undefined);

  // Destination mode
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([]);

  // Time filters (shared)
  const [departureTimeAfter, setDepartureTimeAfter] = useState("");
  const [arrivalTimeBefore, setArrivalTimeBefore] = useState("");

  const [passengers, setPassengers] = useState(1);

  const datePairsPreview = useMemo(
    () => generateDatePairsPreview(dateFrom, dateTo, departureDayOfWeek, returnDayOfWeek),
    [dateFrom, dateTo, departureDayOfWeek, returnDayOfWeek],
  );

  const destinationCombinations = useMemo(() => {
    if (mode !== "destination") return 0;
    const pairs = datePairsPreview.length || 1;
    return selectedDestinations.length * pairs;
  }, [mode, selectedDestinations.length, datePairsPreview.length]);

  const handleSearch = async () => {
    if (!origin) return;

    const params: Record<string, unknown> = {
      originAirportCode: origin.code,
      passengers,
    };

    if (mode === "exact") {
      if (departureDate) params.departureDate = departureDate;
      if (returnDate) params.returnDate = returnDate;
    } else {
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      if (departureDayOfWeek !== undefined) params.departureDayOfWeek = departureDayOfWeek;
      if (returnDayOfWeek !== undefined) params.returnDayOfWeek = returnDayOfWeek;

      if (mode === "destination") {
        params.searchMode = "destination";
        params.destinationAirportCodes = selectedDestinations;
      }
    }

    if (departureTimeAfter) params.departureTimeAfter = departureTimeAfter;
    if (arrivalTimeBefore) params.arrivalTimeBefore = arrivalTimeBefore;

    const result = await createSearch.mutateAsync(params as any);

    if (result.error) {
      console.error("Search creation failed:", result.error);
      return;
    }

    if (result.data) {
      navigate(`/search/${result.data.id}`);
    }
  };

  const isSearchDisabled = !origin || createSearch.isPending || (mode === "destination" && (selectedDestinations.length === 0 || !dateFrom || !dateTo));

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <Plane className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Loty</h1>
        </div>
        <p className="text-muted-foreground">
          Wyszukaj najtansze loty z wybranego lotniska
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Wyszukaj loty</CardTitle>
          <CardDescription>
            Wybierz lotnisko wylotu i opcjonalnie daty podrozy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Lotnisko wylotu
            </label>
            <AirportPicker value={origin} onChange={setOrigin} />
          </div>

          {/* Mode tabs */}
          <div className="flex gap-1 p-1 bg-muted rounded-lg">
            {MODE_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setMode(tab.value)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                  mode === tab.value
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {mode === "exact" ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Data wylotu (opcjonalnie)
                </label>
                <Input
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Data powrotu (opcjonalnie)
                </label>
                <Input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {mode === "destination" && (
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Lotniska docelowe
                  </label>
                  <DestinationPicker
                    selected={selectedDestinations}
                    onChange={setSelectedDestinations}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Od
                  </label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Do
                  </label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Dzien wylotu
                  </label>
                  <select
                    value={departureDayOfWeek ?? ""}
                    onChange={(e) =>
                      setDepartureDayOfWeek(
                        e.target.value === "" ? undefined : Number(e.target.value),
                      )
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Dowolny</option>
                    {DAY_NAMES.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Dzien powrotu
                  </label>
                  <select
                    value={returnDayOfWeek ?? ""}
                    onChange={(e) =>
                      setReturnDayOfWeek(
                        e.target.value === "" ? undefined : Number(e.target.value),
                      )
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Dowolny</option>
                    {DAY_NAMES.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {datePairsPreview.length > 0 && (
                <div className="p-3 bg-muted/50 rounded-md text-sm">
                  <span className="font-medium">
                    {mode === "destination"
                      ? `${destinationCombinations} kombinacji (${selectedDestinations.length} lotnisk x ${datePairsPreview.length} terminow):`
                      : `${datePairsPreview.length} kombinacji:`
                    }
                  </span>{" "}
                  <span className="text-muted-foreground">
                    {datePairsPreview
                      .slice(0, 8)
                      .map((p) =>
                        p.returnDate
                          ? `${formatDateShort(p.departureDate)}-${formatDateShort(p.returnDate)}`
                          : formatDateShort(p.departureDate),
                      )
                      .join(", ")}
                    {datePairsPreview.length > 8 && ` ...i ${datePairsPreview.length - 8} wiecej`}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Time filters */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Wylot po godzinie (opcjonalnie)
              </label>
              <Input
                type="time"
                value={departureTimeAfter}
                onChange={(e) => setDepartureTimeAfter(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Przylot przed godzina (opcjonalnie)
              </label>
              <Input
                type="time"
                value={arrivalTimeBefore}
                onChange={(e) => setArrivalTimeBefore(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Liczba pasazerow
            </label>
            <Input
              type="number"
              min={1}
              max={9}
              value={passengers}
              onChange={(e) => setPassengers(parseInt(e.target.value) || 1)}
              className="w-24"
            />
          </div>

          <Button
            onClick={handleSearch}
            disabled={isSearchDisabled}
            className="w-full"
            size="lg"
          >
            {createSearch.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Rozpoczynam wyszukiwanie...
              </>
            ) : (
              <>
                <Plane className="mr-2 h-4 w-4" />
                Szukaj lotow
              </>
            )}
          </Button>

          {createSearch.isError && (
            <p className="text-destructive text-sm text-center">
              Wystapil blad. Sprobuj ponownie.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
