import { useQuery, useMutation } from "@tanstack/react-query";
import { searchApi } from "@/lib/api";
import type { CreateSearchRequest } from "@loty/shared";

export function useHotels(
  id: string | undefined,
  params: { limit: number; offset: number },
  hotelCount: number,
) {
  return useQuery({
    queryKey: ["hotels", id, params.limit, params.offset, hotelCount],
    queryFn: () => searchApi.getHotels(id!, params),
    enabled: !!id && hotelCount > 0,
  });
}

export function useCreateSearch() {
  return useMutation({
    mutationFn: (data: CreateSearchRequest) => searchApi.create(data),
  });
}

export function useSearch(id: string | undefined) {
  return useQuery({
    queryKey: ["search", id],
    queryFn: () => searchApi.get(id!),
    enabled: !!id,
    refetchInterval: (query) => {
      const status = query.state.data?.data?.status;
      if (status === "completed" || status === "failed") return false;
      return 2000;
    },
  });
}

export function useFlights(
  id: string | undefined,
  params: { limit: number; offset: number; bestPerDestination: boolean },
  flightCount: number,
) {
  return useQuery({
    queryKey: ["flights", id, params.limit, params.offset, params.bestPerDestination, flightCount],
    queryFn: () => searchApi.getFlights(id!, params),
    enabled: !!id,
  });
}
