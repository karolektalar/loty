import { create } from "zustand";

interface SearchFilters {
  airlines: string[];
  maxStops: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: "price" | "duration" | "stops" | "airline";
  sortOrder: "asc" | "desc";
  bestPerDestination: boolean;
  page: number;
  pageSize: number;
}

interface SearchStore {
  filters: SearchFilters;
  setAirlines: (airlines: string[]) => void;
  setMaxStops: (maxStops: number | null) => void;
  setPriceRange: (min: number | null, max: number | null) => void;
  setSortBy: (sortBy: SearchFilters["sortBy"]) => void;
  setSortOrder: (sortOrder: SearchFilters["sortOrder"]) => void;
  setBestPerDestination: (value: boolean) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

const defaultFilters: SearchFilters = {
  airlines: [],
  maxStops: null,
  minPrice: null,
  maxPrice: null,
  sortBy: "price",
  sortOrder: "asc",
  bestPerDestination: false,
  page: 0,
  pageSize: 50,
};

export const useSearchStore = create<SearchStore>((set) => ({
  filters: { ...defaultFilters },
  setAirlines: (airlines) =>
    set((state) => ({ filters: { ...state.filters, airlines } })),
  setMaxStops: (maxStops) =>
    set((state) => ({ filters: { ...state.filters, maxStops, page: 0 } })),
  setPriceRange: (minPrice, maxPrice) =>
    set((state) => ({ filters: { ...state.filters, minPrice, maxPrice, page: 0 } })),
  setSortBy: (sortBy) =>
    set((state) => ({ filters: { ...state.filters, sortBy } })),
  setSortOrder: (sortOrder) =>
    set((state) => ({ filters: { ...state.filters, sortOrder } })),
  setBestPerDestination: (bestPerDestination) =>
    set((state) => ({ filters: { ...state.filters, bestPerDestination, page: 0 } })),
  setPage: (page) =>
    set((state) => ({ filters: { ...state.filters, page } })),
  resetFilters: () => set({ filters: { ...defaultFilters } }),
}));
