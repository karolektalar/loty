import { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Calendar, CalendarRange, MapPin, Clock, Users, Loader2, Plane, ChevronRight } from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { AirportPicker } from "./AirportPicker"
import { DestinationPicker } from "./DestinationPicker"
import { useCreateSearch } from "@/hooks/useSearch"
import type { AirportInfo, CreateSearchRequest } from "@loty/shared"

type SearchMode = "exact" | "range" | "destination"

const modes: { value: SearchMode; label: string; icon: typeof Calendar }[] = [
  { value: "exact", label: "Konkretne daty", icon: Calendar },
  { value: "range", label: "Zakres dat", icon: CalendarRange },
  { value: "destination", label: "Konkretne lotniska", icon: MapPin },
]

const dayNames = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"]

const stagger = {
  animate: { transition: { staggerChildren: 0.05 } },
}

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function SearchPage() {
  const navigate = useNavigate()
  const createSearch = useCreateSearch()

  const [origin, setOrigin] = useState<AirportInfo | null>(null)
  const [mode, setMode] = useState<SearchMode>("exact")
  const [departureDate, setDepartureDate] = useState("")
  const [returnDate, setReturnDate] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [departureDayOfWeek, setDepartureDayOfWeek] = useState<number | undefined>(undefined)
  const [returnDayOfWeek, setReturnDayOfWeek] = useState<number | undefined>(undefined)
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([])
  const [departureTimeAfter, setDepartureTimeAfter] = useState("")
  const [arrivalTimeBefore, setArrivalTimeBefore] = useState("")
  const [passengers, setPassengers] = useState(1)

  const datePairsPreview = useMemo(() => {
    if ((mode !== "range" && mode !== "destination") || !dateFrom || !dateTo) return []
    if (departureDayOfWeek === undefined && returnDayOfWeek === undefined) return []

    const pairs: { departure: string; return: string }[] = []
    const start = new Date(dateFrom)
    const end = new Date(dateTo)
    const maxReturn = new Date(end)
    maxReturn.setDate(maxReturn.getDate() + 6)

    const current = new Date(start)
    while (current <= end && pairs.length < 52) {
      const depDay = current.getDay()
      if (departureDayOfWeek === undefined || depDay === departureDayOfWeek) {
        if (returnDayOfWeek !== undefined) {
          const retDate = new Date(current)
          retDate.setDate(retDate.getDate() + 1)
          while (retDate <= maxReturn && pairs.length < 52) {
            if (retDate.getDay() === returnDayOfWeek) {
              pairs.push({
                departure: current.toISOString().split("T")[0] ?? "",
                return: retDate.toISOString().split("T")[0] ?? "",
              })
            }
            retDate.setDate(retDate.getDate() + 1)
          }
        } else {
          pairs.push({
            departure: current.toISOString().split("T")[0] ?? "",
            return: "",
          })
        }
      }
      current.setDate(current.getDate() + 1)
    }
    return pairs
  }, [mode, dateFrom, dateTo, departureDayOfWeek, returnDayOfWeek])

  const isDisabled =
    !origin ||
    createSearch.isPending ||
    (mode === "destination" && (selectedDestinations.length === 0 || !dateFrom || !dateTo))

  async function handleSearch() {
    if (!origin) return

    const params: CreateSearchRequest = { originAirportCode: origin.code }

    if (mode === "exact") {
      if (departureDate) params.departureDate = departureDate
      if (returnDate) params.returnDate = returnDate
    } else {
      params.searchMode = mode === "destination" ? "destination" : "explore"
      if (dateFrom) params.dateFrom = dateFrom
      if (dateTo) params.dateTo = dateTo
      if (departureDayOfWeek !== undefined) params.departureDayOfWeek = departureDayOfWeek
      if (returnDayOfWeek !== undefined) params.returnDayOfWeek = returnDayOfWeek
    }

    if (mode === "destination" && selectedDestinations.length > 0) {
      params.destinationAirportCodes = selectedDestinations
      params.searchMode = "destination"
    }

    if (departureTimeAfter) params.departureTimeAfter = departureTimeAfter
    if (arrivalTimeBefore) params.arrivalTimeBefore = arrivalTimeBefore
    if (passengers > 1) params.passengers = passengers

    const result = await createSearch.mutateAsync(params)
    if (result.error) return
    if (result.data?.id) {
      navigate(`/search/${result.data.id}`)
    }
  }

  const combinationCount =
    mode === "destination"
      ? selectedDestinations.length * Math.max(datePairsPreview.length, 1)
      : datePairsPreview.length

  return (
    <motion.div variants={stagger} initial="initial" animate="animate">
      {/* Hero background */}
      <div className="relative -mt-8 -mx-8 px-8 pt-16 pb-12 mb-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5" />
        <div className="absolute top-10 left-10 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 right-20 h-48 w-48 rounded-full bg-violet-500/5 blur-3xl" />

        <motion.div variants={fadeUp} className="relative text-center max-w-2xl mx-auto">
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground mb-3">
            Znajdź najtańsze loty
          </h1>
          <p className="text-muted-foreground text-base">
            Porównuj ceny z wielu źródeł jednocześnie
          </p>
        </motion.div>
      </div>

      {/* Search Card */}
      <motion.div variants={fadeUp} className="max-w-3xl mx-auto">
        <Card className="shadow-xl border-border/50">
          <CardContent className="p-8 space-y-6">
            {/* Airport Picker */}
            <div>
              <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                Skąd lecisz?
              </label>
              <AirportPicker
                value={origin}
                onChange={setOrigin}
                placeholder="Wybierz lotnisko wylotu"
              />
            </div>

            {/* Mode Tabs */}
            <div className="flex gap-1 p-1 bg-muted rounded-lg">
              {modes.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setMode(value)}
                  className={`flex items-center gap-2 flex-1 justify-center rounded-md px-3 py-2 text-sm font-medium transition-all ${
                    mode === value
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* Exact Mode */}
            {mode === "exact" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                    Data wylotu
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                    Data powrotu
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Range / Destination Mode */}
            {(mode === "range" || mode === "destination") && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                      Od
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="pl-10 h-12"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                      Do
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="pl-10 h-12"
                      />
                    </div>
                  </div>
                </div>

                {/* Day-of-week selectors */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                      Dzień wylotu
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {dayNames.map((name, i) => (
                        <button
                          key={i}
                          onClick={() => setDepartureDayOfWeek(departureDayOfWeek === i ? undefined : i)}
                          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                            departureDayOfWeek === i
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          {name.slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                      Dzień powrotu
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {dayNames.map((name, i) => (
                        <button
                          key={i}
                          onClick={() => setReturnDayOfWeek(returnDayOfWeek === i ? undefined : i)}
                          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                            returnDayOfWeek === i
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          {name.slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Destination Picker (destination mode only) */}
                {mode === "destination" && (
                  <div>
                    <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                      Destynacje
                    </label>
                    <DestinationPicker
                      selected={selectedDestinations}
                      onChange={setSelectedDestinations}
                    />
                  </div>
                )}

                {/* Date pairs preview */}
                {datePairsPreview.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-0 font-medium">
                        {datePairsPreview.length} kombinacji dat
                      </Badge>
                      {mode === "destination" && selectedDestinations.length > 0 && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-0 font-medium">
                          × {selectedDestinations.length} destynacji = {combinationCount} wyszukiwań
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {datePairsPreview.slice(0, 8).map((pair, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                        >
                          {pair.departure} <ChevronRight className="h-3 w-3" /> {pair.return}
                        </span>
                      ))}
                      {datePairsPreview.length > 8 && (
                        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                          +{datePairsPreview.length - 8} więcej
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Time Filters */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                  <Clock className="inline h-3 w-3 mr-1" />
                  Wylot po
                </label>
                <Input
                  type="time"
                  value={departureTimeAfter}
                  onChange={(e) => setDepartureTimeAfter(e.target.value)}
                  className="h-12"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                  <Clock className="inline h-3 w-3 mr-1" />
                  Przylot przed
                </label>
                <Input
                  type="time"
                  value={arrivalTimeBefore}
                  onChange={(e) => setArrivalTimeBefore(e.target.value)}
                  className="h-12"
                />
              </div>
            </div>

            {/* Passengers */}
            <div>
              <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2 block">
                <Users className="inline h-3 w-3 mr-1" />
                Pasażerowie
              </label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-lg"
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  disabled={passengers <= 1}
                >
                  -
                </Button>
                <span className="font-mono text-lg font-semibold w-8 text-center">{passengers}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-lg"
                  onClick={() => setPassengers(Math.min(9, passengers + 1))}
                  disabled={passengers >= 9}
                >
                  +
                </Button>
              </div>
            </div>

            {/* CTA */}
            <Button
              onClick={handleSearch}
              disabled={isDisabled}
              className="w-full h-12 bg-gradient-indigo hover:opacity-90 text-white font-semibold text-base shadow-lg hover:shadow-indigo transition-all rounded-lg"
            >
              {createSearch.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Rozpoczynam wyszukiwanie...
                </>
              ) : (
                <>
                  <Plane className="h-4 w-4 mr-2" />
                  Szukaj lotów
                </>
              )}
            </Button>

            {/* Error */}
            {createSearch.isError && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
                <span>Wystąpił błąd. Spróbuj ponownie.</span>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
