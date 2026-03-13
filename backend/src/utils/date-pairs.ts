export interface DatePair {
  departureDate: string; // "YYYY-MM-DD"
  returnDate?: string;
}

const MAX_PAIRS = 52;

export function generateDatePairs(
  dateFrom: string,
  dateTo: string,
  departureDayOfWeek?: number,
  returnDayOfWeek?: number,
): DatePair[] {
  // No day-of-week filters → single pair covering the whole range
  if (departureDayOfWeek === undefined && returnDayOfWeek === undefined) {
    return [{ departureDate: dateFrom, returnDate: dateTo }];
  }

  const pairs: DatePair[] = [];
  const from = new Date(dateFrom + "T00:00:00");
  const to = new Date(dateTo + "T00:00:00");

  // Only departureDayOfWeek → each matching day in range, no return
  if (departureDayOfWeek !== undefined && returnDayOfWeek === undefined) {
    const current = new Date(from);
    while (current <= to && pairs.length < MAX_PAIRS) {
      if (current.getDay() === departureDayOfWeek) {
        pairs.push({ departureDate: formatDate(current) });
      }
      current.setDate(current.getDate() + 1);
    }
    return pairs;
  }

  // Only returnDayOfWeek → each matching day in range, no departure
  if (departureDayOfWeek === undefined && returnDayOfWeek !== undefined) {
    const current = new Date(from);
    while (current <= to && pairs.length < MAX_PAIRS) {
      if (current.getDay() === returnDayOfWeek) {
        pairs.push({ departureDate: formatDate(current) });
      }
      current.setDate(current.getDate() + 1);
    }
    return pairs;
  }

  // Both days specified → for each departure day, find next matching return day
  const current = new Date(from);
  // Allow return date up to 6 days after dateTo to close the last trip
  const maxReturn = new Date(to);
  maxReturn.setDate(maxReturn.getDate() + 6);

  while (current <= to && pairs.length < MAX_PAIRS) {
    if (current.getDay() === departureDayOfWeek) {
      // Find the next returnDayOfWeek after current
      const ret = new Date(current);
      ret.setDate(ret.getDate() + 1);
      while (ret.getDay() !== returnDayOfWeek && ret <= maxReturn) {
        ret.setDate(ret.getDate() + 1);
      }
      if (ret.getDay() === returnDayOfWeek) {
        pairs.push({
          departureDate: formatDate(current),
          returnDate: formatDate(ret),
        });
      }
    }
    current.setDate(current.getDate() + 1);
  }

  return pairs;
}

function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
