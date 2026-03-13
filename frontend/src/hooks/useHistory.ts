import { useQuery } from "@tanstack/react-query";
import { historyApi } from "@/lib/api";

export function useHistory() {
  return useQuery({
    queryKey: ["history"],
    queryFn: () => historyApi.list(),
  });
}
