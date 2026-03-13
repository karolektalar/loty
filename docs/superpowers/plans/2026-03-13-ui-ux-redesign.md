# Loty UI/UX Full Redesign — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Loty frontend from a functional 7/10 UI into a polished, professional flight search product with "Clean Indigo" aesthetic — indigo/violet accents, Satoshi + Geist typography, card-based flight results, and framer-motion animations.

**Architecture:** Full visual rebuild of all frontend components while preserving React Router routes, Zustand store, TanStack Query hooks, and API layer unchanged. New design system via CSS variables + extended Tailwind config. framer-motion for page transitions and staggered animations.

**Tech Stack:** React 18, TypeScript, Tailwind CSS 3.4, framer-motion (new), shadcn/ui (re-themed), Satoshi + Geist fonts (new), Zustand, TanStack Query.

---

## File Structure

### Files to Create
- (shimmer animation added to skeleton.tsx, not a separate file)
- `frontend/src/components/layout/PageTransition.tsx` — framer-motion page transition wrapper
- `frontend/src/components/results/FlightCard.tsx` — Individual flight card (replaces table rows)

### Files to Modify
- `frontend/index.html` — Add font CDN links (Satoshi, Geist)
- `frontend/package.json` — Add framer-motion dependency
- `frontend/src/index.css` — New CSS variables (indigo palette), font families, shimmer keyframes
- `frontend/tailwind.config.js` — Extended theme (colors, fonts, shadows, animations)
- `frontend/src/components/ui/skeleton.tsx` — Replace with shimmer variant
- `frontend/src/components/layout/MainLayout.tsx` — Sticky header, backdrop-blur, indigo logo, pill nav
- `frontend/src/App.tsx` — Wrap routes in AnimatePresence for page transitions
- `frontend/src/components/search/SearchPage.tsx` — Hero section, redesigned search card
- `frontend/src/components/search/AirportPicker.tsx` — Larger input, indigo theming
- `frontend/src/components/search/DestinationPicker.tsx` — 3-col grid, improved accordion
- `frontend/src/components/results/ResultsPage.tsx` — Slim progress bar, card layout, underline tabs
- `frontend/src/components/results/FlightFilters.tsx` — Pill chips, sticky sidebar
- `frontend/src/components/results/FlightTable.tsx` — Use FlightCard, grid layout
- `frontend/src/components/history/HistoryPage.tsx` — Horizontal cards, empty state
- `frontend/src/components/analysis/AnalysisPanel.tsx` — Indigo left border, prose styling
- `frontend/src/components/analysis/DealCard.tsx` — Ranking, score bar, redesigned layout

### Files Unchanged
- `frontend/src/lib/api.ts`
- `frontend/src/lib/utils.ts`
- `frontend/src/stores/search.ts`
- `frontend/src/hooks/*` (all hooks)

---

## Chunk 1: Foundation (Design System + Dependencies)

### Task 1: Add framer-motion dependency

**Files:**
- Modify: `frontend/package.json`

- [ ] **Step 1: Install framer-motion**

```bash
cd /home/karol/IdeaProjects/Loty && bun add framer-motion --cwd frontend
```

- [ ] **Step 2: Verify installation**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1 | head -5
```

Expected: Build succeeds (or only existing warnings).

- [ ] **Step 3: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/package.json frontend/bun.lockb && git commit -m "chore: add framer-motion dependency for page transitions"
```

---

### Task 2: Add font links to index.html

**Files:**
- Modify: `frontend/index.html`

- [ ] **Step 1: Add Satoshi and Geist font links**

Replace the `<head>` content of `frontend/index.html` with:

```html
<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Loty - Wyszukiwarka Lotów</title>
    <link href="https://api.fontshare.com/v2/css?f[]=satoshi@700,900&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist-sans/style.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist-mono/style.min.css" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/index.html && git commit -m "chore: add Satoshi and Geist font CDN links"
```

---

### Task 3: Rewrite CSS variables (index.css)

**Files:**
- Modify: `frontend/src/index.css`

- [ ] **Step 1: Replace entire index.css with new design system**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 98%;
    --foreground: 222 84% 5%;

    --card: 0 0% 100%;
    --card-foreground: 222 84% 5%;

    --popover: 0 0% 100%;
    --popover-foreground: 222 84% 5%;

    --primary: 239 84% 67%;
    --primary-foreground: 0 0% 100%;

    --secondary: 220 14% 96%;
    --secondary-foreground: 220 9% 46%;

    --muted: 220 14% 96%;
    --muted-foreground: 220 9% 46%;

    --accent: 220 14% 96%;
    --accent-foreground: 222 84% 5%;

    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;

    --success: 160 84% 39%;
    --success-foreground: 0 0% 100%;

    --warning: 38 92% 50%;
    --warning-foreground: 0 0% 100%;

    --border: 220 13% 91%;
    --input: 220 13% 91%;
    --ring: 239 84% 67%;

    --radius: 0.625rem;
  }

  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground antialiased;
    font-family: "Geist", system-ui, sans-serif;
  }

  *:focus-visible {
    outline: 2px solid hsl(var(--ring));
    outline-offset: 2px;
  }
}

@layer utilities {
  .text-gradient-indigo {
    @apply bg-clip-text text-transparent;
    background-image: linear-gradient(135deg, #6366f1, #8b5cf6);
  }

  .bg-gradient-indigo {
    background-image: linear-gradient(135deg, #6366f1, #8b5cf6);
  }

  .shadow-indigo {
    box-shadow: 0 8px 24px rgba(99, 102, 241, 0.15);
  }
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.animate-shimmer {
  background: linear-gradient(
    90deg,
    hsl(var(--muted)) 25%,
    hsl(var(--muted) / 0.5) 50%,
    hsl(var(--muted)) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s linear infinite;
}
```

- [ ] **Step 2: Verify the app still loads**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1 | tail -5
```

- [ ] **Step 3: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/index.css && git commit -m "feat: rewrite CSS variables with Clean Indigo design system"
```

---

### Task 4: Extend Tailwind config

**Files:**
- Modify: `frontend/tailwind.config.js`

- [ ] **Step 1: Replace tailwind.config.js with extended theme**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        display: ["Satoshi", "system-ui", "sans-serif"],
        body: ["Geist", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(0,0,0,0.04)",
        md: "0 4px 12px rgba(0,0,0,0.06)",
        lg: "0 8px 24px rgba(0,0,0,0.08)",
        xl: "0 12px 40px rgba(0,0,0,0.1)",
        indigo: "0 8px 24px rgba(99,102,241,0.15)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
```

- [ ] **Step 2: Verify build**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1 | tail -5
```

- [ ] **Step 3: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/tailwind.config.js && git commit -m "feat: extend Tailwind config with indigo palette, custom fonts, shadows"
```

---

### Task 5: Create Shimmer skeleton component

**Files:**
- Modify: `frontend/src/components/ui/skeleton.tsx`

- [ ] **Step 1: Rewrite skeleton.tsx with shimmer animation**

```tsx
import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-shimmer rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/ui/skeleton.tsx && git commit -m "feat: replace pulse skeleton with shimmer animation"
```

---

### Task 6: Create PageTransition wrapper

**Files:**
- Create: `frontend/src/components/layout/PageTransition.tsx`

- [ ] **Step 1: Create the PageTransition component**

```tsx
import { motion } from "framer-motion"
import { ReactNode } from "react"

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

const pageTransition = {
  duration: 0.15,
  ease: "easeOut",
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      {children}
    </motion.div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/layout/PageTransition.tsx && git commit -m "feat: add framer-motion PageTransition wrapper"
```

---

## Chunk 2: Layout + Navigation

### Task 7: Rewrite MainLayout with sticky header and indigo theming

**Files:**
- Modify: `frontend/src/components/layout/MainLayout.tsx`

- [ ] **Step 1: Rewrite MainLayout.tsx**

```tsx
import { Link, Outlet, useLocation } from "react-router-dom"
import { Plane, Search, History } from "lucide-react"
import { AnimatePresence } from "framer-motion"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

const navItems = [
  { to: "/", label: "Szukaj", icon: Search },
  { to: "/history", label: "Historia", icon: History },
]

export function MainLayout() {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-background font-body">
      <header
        className={cn(
          "sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b transition-shadow duration-200",
          scrolled ? "shadow-md" : "shadow-none"
        )}
      >
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-indigo">
                <Plane className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight">
                Loty
              </span>
            </Link>

            <nav className="flex items-center gap-1">
              {navItems.map(({ to, label, icon: Icon }) => {
                const isActive =
                  to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(to)

                return (
                  <Link
                    key={to}
                    to={to}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <AnimatePresence mode="wait">
          <Outlet key={location.pathname} />
        </AnimatePresence>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Verify the app renders**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1 | tail -5
```

- [ ] **Step 3: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/layout/MainLayout.tsx && git commit -m "feat: redesign MainLayout with sticky header, backdrop-blur, indigo logo"
```

---

## Chunk 3: SearchPage Redesign

### Task 8: Rewrite SearchPage with hero section and redesigned card

**Files:**
- Modify: `frontend/src/components/search/SearchPage.tsx`

- [ ] **Step 1: Rewrite SearchPage.tsx**

The SearchPage must preserve all existing functionality (3 modes, date pairs preview, day-of-week selectors, time filters, passengers, combination counter, error handling, loading state, navigation to results). Apply new visual layer:

```tsx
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
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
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
                departure: current.toISOString().split("T")[0],
                return: retDate.toISOString().split("T")[0],
              })
            }
            retDate.setDate(retDate.getDate() + 1)
          }
        } else {
          pairs.push({
            departure: current.toISOString().split("T")[0],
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
```

- [ ] **Step 2: Verify build**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1 | tail -10
```

- [ ] **Step 3: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/search/SearchPage.tsx && git commit -m "feat: redesign SearchPage with hero section, pill tabs, day-of-week chips"
```

---

### Task 9: Restyle AirportPicker

**Files:**
- Modify: `frontend/src/components/search/AirportPicker.tsx`

- [ ] **Step 1: Rewrite AirportPicker.tsx with larger input and indigo theming**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/search/AirportPicker.tsx && git commit -m "feat: restyle AirportPicker with larger input and indigo theming"
```

---

### Task 10: Restyle DestinationPicker

**Files:**
- Modify: `frontend/src/components/search/DestinationPicker.tsx`

- [ ] **Step 1: Rewrite DestinationPicker.tsx with 3-col grid and improved accordion**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/search/DestinationPicker.tsx && git commit -m "feat: redesign DestinationPicker with 3-col grid and accordion"
```

---

## Chunk 4: ResultsPage Redesign

### Task 11: Create FlightCard component

**Files:**
- Create: `frontend/src/components/results/FlightCard.tsx`

- [ ] **Step 1: Create FlightCard.tsx**

```tsx
import { ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatPrice, formatDuration } from "@/lib/utils"
import type { Flight } from "@loty/shared"

interface FlightCardProps {
  flight: Flight
  isBestDeal?: boolean
}

export function FlightCard({ flight, isBestDeal }: FlightCardProps) {
  return (
    <div className="group relative rounded-xl border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-md">
      {isBestDeal && (
        <div className="absolute -top-2.5 left-4">
          <Badge className="bg-gradient-indigo text-white border-0 shadow-sm text-xs">
            Najlepsza cena
          </Badge>
        </div>
      )}

      {/* Top row: destination + airline + stops */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-base">{flight.destinationCity}</span>
            <span className="font-mono text-xs text-primary font-bold">{flight.destinationAirportCode}</span>
          </div>
          {flight.destinationCountry && (
            <span className="text-xs text-muted-foreground">{flight.destinationCountry}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{flight.airline}</span>
          <Badge
            variant="secondary"
            className={
              flight.stops === 0
                ? "bg-success/10 text-success border-0"
                : "bg-muted text-muted-foreground border-0"
            }
          >
            {flight.stops === 0 ? "Bezpośredni" : `${flight.stops} przesiad${flight.stops === 1 ? "ka" : "ki"}`}
          </Badge>
        </div>
      </div>

      {/* Timeline */}
      {(flight.departureTime || flight.arrivalTime) && (
        <div className="flex items-center gap-3 mb-3 py-2">
          <div className="text-center">
            <div className="font-mono text-sm font-semibold">{flight.departureTime || "—"}</div>
          </div>
          <div className="flex-1 flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <div className="flex-1 h-px bg-border" />
            {flight.stops > 0 && (
              <>
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                <div className="flex-1 h-px bg-border" />
              </>
            )}
            <div className="h-2 w-2 rounded-full bg-primary" />
          </div>
          <div className="text-center">
            <div className="font-mono text-sm font-semibold">{flight.arrivalTime || "—"}</div>
          </div>
        </div>
      )}

      {/* Dates */}
      {(flight.outboundDate || flight.returnDate) && (
        <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
          {flight.outboundDate && <span>Wylot: {flight.outboundDate}</span>}
          {flight.returnDate && <span>Powrót: {flight.returnDate}</span>}
        </div>
      )}

      {/* Bottom: price + duration + link */}
      <div className="flex items-end justify-between pt-2 border-t border-border/50">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xl font-bold">
            {formatPrice(flight.price, flight.currency)}
          </span>
          {flight.durationMinutes && (
            <span className="text-sm text-muted-foreground">
              {formatDuration(flight.durationMinutes)}
            </span>
          )}
        </div>
        {flight.bookingUrl && (
          <a
            href={flight.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
          >
            Zobacz ofertę
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/results/FlightCard.tsx && git commit -m "feat: create FlightCard component with timeline visualization"
```

---

### Task 12: Rewrite FlightTable to use FlightCard

**Files:**
- Modify: `frontend/src/components/results/FlightTable.tsx`

- [ ] **Step 1: Rewrite FlightTable.tsx**

```tsx
import { ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { FlightCard } from "./FlightCard"
import { formatPrice } from "@/lib/utils"
import type { Flight } from "@loty/shared"

interface FlightTableProps {
  flights: Flight[]
  filters: {
    bestPerDestination: boolean
    sortBy: string
  }
}

export function FlightTable({ flights, filters }: FlightTableProps) {
  if (flights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <p className="text-sm">Brak lotów pasujących do filtrów</p>
      </div>
    )
  }

  // Find cheapest flight for "best deal" badge
  const cheapestPrice = Math.min(...flights.map((f) => f.price))

  if (filters.bestPerDestination) {
    // Compact grid mode
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {flights.map((flight) => (
          <div
            key={flight.id}
            className="flex items-center justify-between rounded-xl border bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm"
          >
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold">{flight.destinationCity}</span>
              <span className="font-mono text-xs text-primary font-bold">{flight.destinationAirportCode}</span>
              {flight.destinationCountry && (
                <span className="text-xs text-muted-foreground">{flight.destinationCountry}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-lg">{formatPrice(flight.price, flight.currency)}</span>
              {flight.bookingUrl && (
                <a
                  href={flight.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Full card mode
  return (
    <div className="space-y-3">
      {flights.map((flight) => (
        <FlightCard
          key={flight.id}
          flight={flight}
          isBestDeal={flight.price === cheapestPrice}
        />
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/results/FlightTable.tsx && git commit -m "feat: rewrite FlightTable with FlightCard grid and compact mode"
```

---

### Task 13: Rewrite FlightFilters with pill chips

**Files:**
- Modify: `frontend/src/components/results/FlightFilters.tsx`

- [ ] **Step 1: Rewrite FlightFilters.tsx**

```tsx
import { ArrowUpDown, RotateCcw } from "lucide-react"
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
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/results/FlightFilters.tsx && git commit -m "feat: redesign FlightFilters with pill chips and toggle sort"
```

---

### Task 14: Rewrite ResultsPage

**Files:**
- Modify: `frontend/src/components/results/ResultsPage.tsx`

- [ ] **Step 1: Rewrite ResultsPage.tsx with slim progress bar, card layout, underline tabs**

```tsx
import { useParams } from "react-router-dom"
import { Loader2, CheckCircle2, AlertCircle, Search, Brain, Plane } from "lucide-react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { FlightTable } from "./FlightTable"
import { FlightFilters } from "./FlightFilters"
import { AnalysisPanel } from "@/components/analysis/AnalysisPanel"
import { useSearch, useFlights } from "@/hooks/useSearch"
import { useSearchStore } from "@/stores/search"
import { cn } from "@/lib/utils"
import { useState } from "react"

const statusConfig = {
  pending: { color: "bg-muted text-muted-foreground", icon: Loader2, label: "Oczekuje", animate: true },
  scraping: { color: "bg-primary/10 text-primary", icon: Search, label: "Szukam lotów", animate: true },
  analyzing: { color: "bg-violet-500/10 text-violet-600", icon: Brain, label: "Analizuję", animate: true },
  completed: { color: "bg-success/10 text-success", icon: CheckCircle2, label: "Zakończono", animate: false },
  failed: { color: "bg-destructive/10 text-destructive", icon: AlertCircle, label: "Błąd", animate: false },
}

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

export function ResultsPage() {
  const { id } = useParams<{ id: string }>()
  const { data: searchResponse, isLoading } = useSearch(id)
  const searchData = searchResponse?.data
  const [activeTab, setActiveTab] = useState<"flights" | "analysis">("flights")

  const { filters, setPage } = useSearchStore()

  const { data: flightsResponse } = useFlights(
    id,
    {
      limit: filters.pageSize,
      offset: filters.page * filters.pageSize,
      bestPerDestination: filters.bestPerDestination,
    },
    searchData?.flightCount ?? 0
  )

  const flights = flightsResponse?.data ?? []
  const totalFlights = (flightsResponse as any)?.total ?? 0

  if (isLoading) {
    return (
      <motion.div {...fadeUp} className="space-y-4 py-12">
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Skeleton className="h-48 rounded-xl" />
          <div className="lg:col-span-3 space-y-3">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        </div>
      </motion.div>
    )
  }

  if (!searchData) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Nie znaleziono wyszukiwania.
      </div>
    )
  }

  const status = statusConfig[searchData.status] || statusConfig.pending
  const StatusIcon = status.icon

  const progress =
    searchData.status === "completed" ? 100
    : searchData.status === "failed" ? 100
    : searchData.status === "analyzing" ? 75
    : searchData.status === "scraping"
      ? searchData.totalPairs > 0
        ? 10 + Math.round((searchData.scrapedPairs / searchData.totalPairs) * 55)
        : 40
    : 10

  const isCompleted = searchData.status === "completed"
  const isFailed = searchData.status === "failed"

  return (
    <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.05 } } }}>
      {/* Progress bar */}
      {!isCompleted && !isFailed && (
        <div className="fixed top-14 left-0 right-0 z-40 h-1 bg-muted">
          <div
            className="h-full bg-gradient-indigo transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <motion.div variants={fadeUp} className="space-y-6">
        {/* Status card */}
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-lg text-primary">{searchData.originAirportCode}</span>
                  <Plane className="h-4 w-4 text-muted-foreground" />
                  {searchData.destinationAirportCodes ? (
                    <span className="text-sm text-muted-foreground">
                      {searchData.destinationAirportCodes.length} destynacji
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {searchData.departureDate || searchData.dateFrom} — {searchData.returnDate || searchData.dateTo}
                    </span>
                  )}
                </div>
                {searchData.passengers > 1 && (
                  <span className="text-xs text-muted-foreground">{searchData.passengers} pasażerów</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {searchData.flightCount > 0 && (
                  <span className="text-sm text-muted-foreground">{searchData.flightCount} lotów</span>
                )}
                <Badge variant="secondary" className={cn("border-0 font-medium", status.color)}>
                  <StatusIcon className={cn("h-3.5 w-3.5 mr-1", status.animate && "animate-spin")} />
                  {status.label}
                </Badge>
              </div>
            </div>

            {/* Progress text for multi-pair */}
            {searchData.status === "scraping" && searchData.totalPairs > 1 && (
              <div className="mt-2 text-xs text-muted-foreground">
                Przeszukiwanie {searchData.scrapedPairs} z {searchData.totalPairs} kombinacji dat...
              </div>
            )}
          </CardContent>
        </Card>

        {/* Failed state */}
        {isFailed && searchData.errorMessage && (
          <div className="flex items-center gap-3 rounded-xl bg-destructive/10 px-5 py-4 text-sm text-destructive">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <div className="font-medium">Wyszukiwanie nie powiodło się</div>
              <div className="text-xs mt-0.5 opacity-80">{searchData.errorMessage}</div>
              <a href="/" className="text-xs mt-1 underline hover:opacity-80 block">Spróbuj ponownie</a>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b">
          <button
            onClick={() => setActiveTab("flights")}
            className={cn(
              "relative pb-3 text-sm font-medium transition-colors",
              activeTab === "flights" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Loty
            {totalFlights > 0 && (
              <Badge variant="secondary" className="ml-2 border-0 bg-primary/10 text-primary text-xs px-1.5 py-0">
                {totalFlights}
              </Badge>
            )}
            {activeTab === "flights" && (
              <motion.div
                layoutId="tab-underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
              />
            )}
          </button>
          <button
            onClick={() => isCompleted && setActiveTab("analysis")}
            disabled={!isCompleted}
            className={cn(
              "relative pb-3 text-sm font-medium transition-colors",
              activeTab === "analysis" ? "text-foreground" : "text-muted-foreground",
              !isCompleted && "opacity-50 cursor-not-allowed"
            )}
          >
            Analiza AI
            {activeTab === "analysis" && (
              <motion.div
                layoutId="tab-underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
              />
            )}
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "flights" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <div className="sticky top-20">
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <FlightFilters />
                  </CardContent>
                </Card>
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4">
              <FlightTable flights={flights} filters={filters} />

              {/* Pagination */}
              {totalFlights > filters.pageSize && (
                <div className="flex items-center justify-center gap-4 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setPage(filters.page - 1)}
                    disabled={filters.page === 0}
                  >
                    ← Poprzednia
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {filters.page * filters.pageSize + 1}–
                    {Math.min((filters.page + 1) * filters.pageSize, totalFlights)} z {totalFlights}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setPage(filters.page + 1)}
                    disabled={(filters.page + 1) * filters.pageSize >= totalFlights}
                  >
                    Następna →
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "analysis" && isCompleted && (
          <AnalysisPanel searchId={id!} isCompleted={isCompleted} />
        )}
      </motion.div>
    </motion.div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1 | tail -10
```

- [ ] **Step 3: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/results/ResultsPage.tsx && git commit -m "feat: redesign ResultsPage with slim progress bar, card layout, underline tabs"
```

---

## Chunk 5: Analysis + History + Final Polish

### Task 15: Rewrite AnalysisPanel

**Files:**
- Modify: `frontend/src/components/analysis/AnalysisPanel.tsx`

- [ ] **Step 1: Rewrite AnalysisPanel.tsx**

```tsx
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DealCard } from "./DealCard"
import { useAnalysis } from "@/hooks/useAnalysis"

interface AnalysisPanelProps {
  searchId: string
  isCompleted: boolean
}

export function AnalysisPanel({ searchId, isCompleted }: AnalysisPanelProps) {
  const { data, isLoading } = useAnalysis(searchId, isCompleted)
  const analysis = data?.data

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-4/5 rounded-lg" />
        <Skeleton className="h-4 w-3/5 rounded-lg" />
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Brak analizy AI dla tego wyszukiwania.
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* AI Summary */}
      <Card className="border-l-4 border-l-primary border-border/50">
        <CardContent className="p-6">
          <h3 className="font-display text-lg font-bold mb-4">Analiza AI</h3>
          <div className="prose prose-sm max-w-none text-[15px] leading-[1.7] [&_h1]:font-display [&_h1]:text-lg [&_h2]:font-display [&_h2]:text-base [&_h3]:font-display [&_h3]:text-sm [&_a]:text-primary [&_a]:underline [&_li]:marker:text-primary [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-sm [&_pre]:bg-muted [&_pre]:rounded-lg [&_pre]:p-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {analysis.summary}
            </ReactMarkdown>
          </div>
          <div className="mt-4 pt-3 border-t">
            <Badge variant="secondary" className="border-0 text-xs text-muted-foreground">
              {analysis.modelUsed} · {analysis.inputTokens?.toLocaleString() || "?"} in / {analysis.outputTokens?.toLocaleString() || "?"} out
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Top Deals */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div>
          <h3 className="font-display text-lg font-bold mb-4">Top oferty</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysis.recommendations.map((rec) => (
              <DealCard key={rec.rank} recommendation={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/analysis/AnalysisPanel.tsx && git commit -m "feat: redesign AnalysisPanel with indigo left border and prose styling"
```

---

### Task 16: Rewrite DealCard

**Files:**
- Modify: `frontend/src/components/analysis/DealCard.tsx`

- [ ] **Step 1: Rewrite DealCard.tsx**

```tsx
import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { FlightRecommendation } from "@loty/shared"

const ratingConfig = {
  excellent: { bg: "bg-emerald-500/10", text: "text-emerald-600", bar: "bg-emerald-500", label: "Świetna" },
  good: { bg: "bg-primary/10", text: "text-primary", bar: "bg-primary", label: "Dobra" },
  fair: { bg: "bg-amber-500/10", text: "text-amber-600", bar: "bg-amber-500", label: "OK" },
  expensive: { bg: "bg-red-500/10", text: "text-red-600", bar: "bg-red-500", label: "Droga" },
}

interface DealCardProps {
  recommendation: FlightRecommendation
}

export function DealCard({ recommendation: rec }: DealCardProps) {
  const rating = ratingConfig[rec.priceRating] || ratingConfig.fair

  return (
    <Card className="border-border/50 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/5">
      <CardContent className="p-5">
        {/* Rank + Destination */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-gradient-indigo font-display text-2xl font-bold">#{rec.rank}</span>
            <h4 className="font-display font-bold text-lg mt-0.5">{rec.destinationCity}</h4>
            <div className="text-sm text-muted-foreground">{rec.airline}</div>
          </div>
          <Badge className={`${rating.bg} ${rating.text} border-0 font-medium`}>
            {rating.label}
          </Badge>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-mono text-2xl font-bold">{rec.price} {rec.currency}</span>
          <Badge variant="secondary" className="border-0 text-xs">
            {rec.stops === 0 ? "Bezpośredni" : `${rec.stops} przesiad${rec.stops === 1 ? "ka" : "ki"}`}
          </Badge>
        </div>

        {/* Score bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Ocena</span>
            <span className="font-mono font-semibold">{rec.dealScore}/10</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${rating.bar}`}
              style={{ width: `${rec.dealScore * 10}%` }}
            />
          </div>
        </div>

        {/* Highlights */}
        {rec.highlights && rec.highlights.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-border/50">
            {rec.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/analysis/DealCard.tsx && git commit -m "feat: redesign DealCard with score bar, ranking gradient, and checkmark highlights"
```

---

### Task 17: Rewrite HistoryPage

**Files:**
- Modify: `frontend/src/components/history/HistoryPage.tsx`

- [ ] **Step 1: Rewrite HistoryPage.tsx**

```tsx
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
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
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
          const status = statusConfig[search.status] || statusConfig.pending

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
```

- [ ] **Step 2: Commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add frontend/src/components/history/HistoryPage.tsx && git commit -m "feat: redesign HistoryPage with horizontal cards and empty state"
```

---

### Task 18: Final build verification and fix any issues

**Files:**
- All modified files

- [ ] **Step 1: Full build**

```bash
cd /home/karol/IdeaProjects/Loty/frontend && bun run build 2>&1
```

If there are TypeScript errors, fix them based on the error messages.

- [ ] **Step 2: Dev server visual check**

```bash
cd /home/karol/IdeaProjects/Loty && bun run dev
```

Open http://localhost:5175 and verify:
- SearchPage: hero gradient, search card, pill tabs, airport picker, day-of-week chips
- ResultsPage: slim progress bar, flight cards, pill filters, underline tabs
- HistoryPage: horizontal cards, empty state
- Navigation: sticky header, backdrop-blur, indigo logo, pill nav items
- Animations: page transitions, staggered fade-in, hover effects

- [ ] **Step 3: Fix any visual issues found during verification**

- [ ] **Step 4: Final commit**

```bash
cd /home/karol/IdeaProjects/Loty && git add -A && git commit -m "feat: complete UI/UX full redesign with Clean Indigo aesthetic"
```
