import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingApi } from "@/lib/api";

export function useBookingSession() {
  return useQuery({
    queryKey: ["booking-session"],
    queryFn: () => bookingApi.getSessionStatus(),
  });
}

export function useBookingLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => bookingApi.login(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking-session"] });
    },
  });
}

export function useBookingClearSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => bookingApi.clearSession(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking-session"] });
    },
  });
}
