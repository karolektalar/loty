import type { ApiResponse, AirportInfo, FlightSearch, Flight, Hotel, AiAnalysis, CreateSearchRequest, DestinationMap } from "@loty/shared";

const API_BASE = "/api";

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      return {
        error: {
          code: response.status.toString(),
          message: error.error?.message || response.statusText,
        },
      };
    }

    const json = await response.json();
    return json;
  } catch (error) {
    return {
      error: {
        code: "NETWORK_ERROR",
        message: error instanceof Error ? error.message : "Network error",
      },
    };
  }
}

export const searchApi = {
  create: (data: CreateSearchRequest) =>
    fetchApi<FlightSearch>("/search", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  get: (id: string) =>
    fetchApi<FlightSearch>(`/search/${id}`),

  getFlights: async (id: string, params: { limit: number; offset: number; bestPerDestination: boolean }) => {
    const qs = `limit=${params.limit}&offset=${params.offset}&bestPerDestination=${params.bestPerDestination}`;
    const res = await fetchApi<Flight[]>(`/search/${id}/flights?${qs}`);
    // total comes at root level from backend
    return res as typeof res & { total?: number };
  },

  getAnalysis: (id: string) =>
    fetchApi<AiAnalysis | null>(`/search/${id}/analysis`),

  getHotels: async (id: string, params: { limit: number; offset: number }) => {
    const qs = `limit=${params.limit}&offset=${params.offset}`;
    const res = await fetchApi<Hotel[]>(`/search/${id}/hotels?${qs}`);
    return res as typeof res & { total?: number };
  },
};

export const airportsApi = {
  search: (q: string) =>
    fetchApi<AirportInfo[]>(`/airports?q=${encodeURIComponent(q)}`),
};

export const historyApi = {
  list: (limit = 20) =>
    fetchApi<FlightSearch[]>(`/history?limit=${limit}`),
};

export const bookingApi = {
  getSessionStatus: () =>
    fetchApi<{ hasSession: boolean }>("/booking/session"),

  login: () =>
    fetchApi<{ success: boolean }>("/booking/login", { method: "POST" }),

  clearSession: () =>
    fetchApi<{ success: boolean }>("/booking/session", { method: "DELETE" }),
};

export const destinationsApi = {
  list: () =>
    fetchApi<DestinationMap>("/destinations"),
};
