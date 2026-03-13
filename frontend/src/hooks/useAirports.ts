import { useQuery } from "@tanstack/react-query";
import { airportsApi } from "@/lib/api";
import { useState, useEffect } from "react";

export function useAirportSearch(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  return useQuery({
    queryKey: ["airports", debouncedQuery],
    queryFn: () => airportsApi.search(debouncedQuery),
    enabled: debouncedQuery.length >= 1,
  });
}
