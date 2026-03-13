import type { AirportInfo } from "@loty/shared";
import airportsData from "../data/airports.json";

const airports: AirportInfo[] = airportsData;

export class AirportService {
  search(query: string): AirportInfo[] {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    return airports
      .filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }

  getByCode(code: string): AirportInfo | undefined {
    return airports.find((a) => a.code === code.toUpperCase());
  }
}
