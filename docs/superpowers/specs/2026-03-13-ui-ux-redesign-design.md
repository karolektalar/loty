# Loty UI/UX Full Redesign — Design Spec

## Context

Loty is a flight search application for users looking for cheap flights. The current frontend (React 18 + Vite + Tailwind + shadcn/ui) scores ~7/10 visually — functional and clean but lacks character. This redesign aims to transform it into a polished, professional product that builds user trust.

**Aesthetic direction**: Clean Indigo — light background, indigo/violet accents, tech-product feel inspired by Vercel and Linear (light mode).

**Approach**: Full Rebuild — rewrite all frontend components from scratch with maximum visual quality.

## Design System

### Color Palette

```
Primary:        #6366f1 (indigo-500)
Primary hover:  #4f46e5 (indigo-600)
Primary gradient: #6366f1 → #8b5cf6 (indigo→violet, 135deg)
Primary subtle: rgba(99, 102, 241, 0.08)
Primary border: rgba(99, 102, 241, 0.15)

Background:     #fafafa (main page)
Surface:        #ffffff (cards, panels)
Subtle:         #f3f4f6 (secondary backgrounds)

Foreground:     #111827 (headings)
Body:           #374151 (body text)
Muted:          #9ca3af (labels, secondary text)

Border:         #e5e7eb (default)
Border hover:   #d1d5db

Success:        #10b981
Warning:        #f59e0b
Error:          #ef4444

Status colors (badge backgrounds / text):
  Pending:    #f3f4f6 / #6b7280
  Scraping:   rgba(99,102,241,0.1) / #6366f1
  Analyzing:  rgba(139,92,246,0.1) / #8b5cf6
  Completed:  rgba(16,185,129,0.1) / #10b981
  Failed:     rgba(239,68,68,0.1) / #ef4444
```

### Typography

| Role | Font | Weight | Size | Tracking |
|------|------|--------|------|----------|
| Display (h1) | Satoshi | 700 | 40px | -0.5px |
| Heading (h2) | Satoshi | 700 | 28px | -0.3px |
| Subheading (h3) | Satoshi | 600 | 20px | -0.2px |
| Body | Geist | 400/500 | 15px | 0 |
| Small | Geist | 400 | 13px | 0 |
| Label | Geist | 500 | 11px | 1.5px (uppercase) |
| Mono (codes, prices) | Geist Mono | 600/700 | inherit | 0 |

Satoshi loaded from Fontshare CDN; Geist and Geist Mono loaded from Vercel CDN. All with `font-display: swap`.

### Spacing

Base unit: 4px. Consistent scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px.

- Section gaps: 48-64px
- Card padding: 24px (standard), 32px (hero card)
- Component gaps: 12-16px
- Tight gaps (badge, icon+text): 6-8px

### Border Radius

- Cards: 16px
- Buttons: 10px (standard), 999px (pill)
- Inputs: 10px
- Badges: 6px
- Small elements: 4px

### Shadows

```
shadow-sm:  0 1px 2px rgba(0,0,0,0.04)
shadow-md:  0 4px 12px rgba(0,0,0,0.06)
shadow-lg:  0 8px 24px rgba(0,0,0,0.08)
shadow-xl:  0 12px 40px rgba(0,0,0,0.1)
shadow-indigo: 0 8px 24px rgba(99,102,241,0.15)
```

### Focus States

- Focus ring: 2px solid #6366f1, 2px offset from element
- Applied to all interactive elements (buttons, inputs, links, tabs)
- `focus-visible` only (no ring on mouse click)

### Animations

| Animation | Duration | Easing | Description |
|-----------|----------|--------|-------------|
| Page enter | 400ms | ease-out | Staggered fade-up (opacity 0→1, translateY 12→0, 50ms stagger per child) |
| Hover card | 200ms | ease-out | scale(1.01-1.02), shadow elevation |
| Transition default | 200ms | ease-out | Color, border, shadow changes |
| Progress bar | 500ms | ease-out | Width transition |
| Skeleton shimmer | 1.5s | linear | Left-to-right gradient sweep (not pulse) |
| Page transition | 150ms | ease-out | Fade + slide-up on route change |
| Border slide-in | 200ms | ease-out | Left border 0→4px (history cards hover) |

## Pages

### SearchPage

**Layout**: Full-width hero with centralized search card.

- Hero section: subtle gradient mesh background (indigo at top-left corner, fading to white). Decorative floating shapes (low opacity indigo circles) for atmosphere.
- Heading: "Znajdź najtańsze loty" — Satoshi Bold 40px, centered.
- Subheading: "Porównuj ceny z wielu źródeł jednocześnie" — Geist Regular 16px, muted color.
- Search card: white, shadow-xl, max-w-3xl centered, 32px padding, 16px radius.

**Search card contents**:
- Airport picker: full width, 48px height, plane icon inside input, combobox dropdown with improved styling.
- Mode tabs: pill-style (indigo background on active, ghost on rest), not box-style.
- Date inputs: side-by-side with calendar icons, custom styled (not native date picker visuals).
- Day-of-week selectors (range/destination modes): pill-chip group for departure and return days (Mon-Sun). Indigo fill on selected, ghost on rest. Replaces native `<select>` dropdowns.
- Destination picker: accordion per continent (expand/collapse with chevron animation). 3-column grid of checkbox items within each continent. "Select all" checkbox per continent header. Selection count badge "(X/Y)" per continent in muted text. Hover: indigo border highlight on individual destinations.
- Time filters: side-by-side, same styling as date inputs.
- Passengers: number input with +/- buttons.
- CTA button: full width, 48px height, indigo→violet gradient background, white text, font-semibold, shadow-lg, hover: shadow-indigo-500/25.
- Combination preview: indigo-tinted badge showing count + expandable list of generated date pairs below (max 8 visible, "+N more" if more). Each pair styled as a small pill with departure→return dates.
- Error state: inline error banner below CTA button — red-tinted background (rgba(239,68,68,0.08)), red text, rounded, with icon.

**Animation**: Staggered fade-in on load — hero text first, then card, then form fields.

### ResultsPage

**Layout**: Two-column with sticky sidebar.

- Top bar: compact summary card — origin → destinations, dates, passengers. Status badge with pulse animation for active states.
- Progress: slim indigo progress bar at page top (YouTube/Linear style), not inside a card.
- Left column: filters sidebar (280px, sticky).
- Right column: flight results.

**Flight display — cards not table**:
Each flight as an individual card:
- Top-left: destination city + airport code (mono) + country. Top-right: airline name + stops badge ("Bezpośredni" in green, "1 przesiadka" in muted).
- Middle: visual flight timeline — circle → line → circle with departure/arrival times and airport codes. Outbound and return dates displayed below the timeline (e.g., "Wylot: 12 mar · Powrót: 19 mar").
- Bottom-left: price (large, Geist Mono, bold) + duration (muted, e.g., "2h 35m"). Bottom-right: "Zobacz ofertę" ghost indigo button (opens Google Flights search URL in new tab).
- Best deal gets a gradient indigo pill badge: "Najlepsza cena".
- Hover: border transitions to indigo-200, shadow elevation.

**Filters sidebar**:
- Sticky, independent scroll.
- "Najlepsza na destynację" switch at top, prominent with description text.
- Sections with dividers:
  - Przesiadki (stops): pill chips for 0, 1, 2 — indigo fill on active.
  - Sortowanie (sort): pill chips for Cena, Czas, Przesiadki, Linia — indigo fill on active. Sort order toggle button (↑/↓) next to active sort.
  - Linie lotnicze (airlines): checkbox list filtered from available flights, scrollable if many.
- "Resetuj filtry" ghost button at bottom.

**Progress text**: "Przeszukiwanie X z Y kombinacji dat..." displayed below the progress bar during multi-pair scraping.

**Loading state**: Skeleton flight cards (3-4 shimmer placeholders) while initial data loads.

**Error state**: When search fails, full-width error banner with red-tinted background, error icon, error message text, and "Spróbuj ponownie" link back to search page.

**Tabs**: Underline-style (not shadcn box tabs). Indigo underline on active with animated transition. Counter badge next to "Loty" label.

**Pagination**: Centered prev/next buttons with arrow icons + range text "1-50 z 200" between them. Pill-style buttons, indigo on hover. Disabled state with opacity-50 when at first/last page.

**Compact mode** (best per destination): Simplified cards showing destination city, best price, and booking link. Grid layout (2-3 columns).

### AnalysisPanel

- AI Summary: card with 4px indigo left border. Content is Markdown rendered via `react-markdown` + `remark-gfm`. Prose styling: Geist 16px, line-height 1.7. Markdown elements styled: headings (Satoshi, smaller sizes), lists (indigo bullet markers), links (indigo underline), code blocks (subtle gray background, Geist Mono), tables (bordered, alternating row tint).
- Model info: small pill badge at bottom — "Claude 3.5 Sonnet · 1,234 tokens" in muted.
- Loading: shimmer skeleton, 3 lines of varying width (80%, 100%, 60%).

### DealCard

- Ranking number: large indigo gradient text, Satoshi Bold 28px.
- Header: destination city (bold, 20px) + country (muted) + flag emoji.
- Airline name: displayed below destination, muted text.
- Stops badge: "Bezpośredni" or "X przesiadki" pill, same color scheme as flight cards.
- Price section: price in Geist Mono 24px bold + rating badge with gradient (Excellent=green→emerald, Good=indigo→blue, Fair=amber, Expensive=red).
- Score: visual bar 0-10, filled portion in rating color.
- Highlights: checkmark icon + text (not bullet points).
- Grid: 1 col mobile, 2 col tablet, 3 col desktop.
- Hover: scale(1.02), shadow-xl with indigo tint.

### HistoryPage

- Heading: "Historia wyszukiwań" + muted subtitle with search count.
- Cards: horizontal layout.
  - Left: origin code (large, mono, bold) + plane icon → destination airports/count. For destination-mode searches, show target airport codes as pills. For date-range searches, show date range.
  - Center: date range, flight count, creation timestamp (formatted as Polish locale datetime, e.g., "13 mar 2026, 14:30").
  - Right: status badge (colored pill) + arrow "→" (clickable, links to results).
- Empty state: plane icon illustration + "Brak wyszukiwań" text + CTA "Szukaj lotów".
- Hover: indigo left-border slide-in (0→4px), subtle shadow.

### MainLayout (Navigation)

- Sticky header, white background with backdrop-blur on scroll.
- Bottom shadow appears on scroll (scroll-triggered).
- Logo: plane icon in indigo gradient rounded square (8px radius) + "Loty" in Satoshi Bold.
- Nav items: ghost buttons, active item gets indigo background pill.
- Right side: reserved space for future avatar/settings.
- Content area: container max-w-7xl (1280px, wider than current 1400px 2xl breakpoint only applies at 2xl). SearchPage hero is full-width; search card is max-w-3xl centered within.
- Page transitions: fade + slide-up on route change (150ms).

## Technical Approach

### What changes
- All component files rewritten (new JSX structure, new class names)
- `index.css` — new CSS variables, new color palette, font imports
- `tailwind.config.js` — extended theme with new colors, fonts, animations
- New shimmer animation keyframes
- `framer-motion` added for page transitions (AnimatePresence + route-level motion.div) and staggered entrance animations. CSS transitions used for simple hover/focus states.

### What stays
- React Router structure (same routes: `/`, `/search/:id`, `/history`)
- Zustand store (`search.ts`) — same state shape and actions
- TanStack Query hooks — same data fetching logic
- API layer (`lib/api.ts`) — untouched
- shadcn/ui primitives can be reused where they fit (Popover, Command for airport picker), but re-themed

### Font loading strategy
- Satoshi: loaded from Fontshare CDN via `<link>` in `index.html`
- Geist + Geist Mono: loaded from Vercel CDN or local files
- `font-display: swap` for performance

### Responsive breakpoints
- Mobile: < 768px (single column, stacked cards)
- Tablet: 768-1024px (2 columns where applicable)
- Desktop: > 1024px (full layout with sidebar)

## Out of Scope

- Dark mode (can be added later, design system supports it)
- User authentication / accounts
- Backend changes
- New features or routes
- i18n (keeping Polish language as-is)
