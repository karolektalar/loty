import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/lib/api";

export function useAnalysis(searchId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["analysis", searchId],
    queryFn: () => searchApi.getAnalysis(searchId!),
    enabled: !!searchId && enabled,
  });
}
