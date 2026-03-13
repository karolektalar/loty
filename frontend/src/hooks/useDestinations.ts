import { useQuery } from "@tanstack/react-query";
import { destinationsApi } from "@/lib/api";

export function useDestinations() {
  return useQuery({
    queryKey: ["destinations"],
    queryFn: () => destinationsApi.list(),
    staleTime: Infinity,
  });
}
