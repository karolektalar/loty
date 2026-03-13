import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import type { ScrapedFlight } from "@loty/shared";

export class FlightScraperService {
  private browser: Browser | null = null;

  private async getBrowser(): Promise<Browser> {
    if (!this.browser || !this.browser.isConnected()) {
      this.browser = await chromium.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
    }
    return this.browser;
  }

  private async withBrowserContext<T>(fn: (page: Page, context: BrowserContext) => Promise<T>): Promise<T> {
    const browser = await this.getBrowser();
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      locale: "pl-PL",
      viewport: { width: 1920, height: 1080 },
    });
    const page = await context.newPage();
    try {
      return await fn(page, context);
    } finally {
      await context.close();
    }
  }

  private async navigateAndSetup(page: Page, url: string, originCode: string): Promise<void> {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await this.handleConsent(page);
    await page.waitForLoadState("load", { timeout: 15000 }).catch(() => {});
    await this.randomDelay(4000, 6000);
    // Dismiss any Google overlays/popups that might block interaction
    await this.dismissOverlays(page);
    await this.setOriginAirport(page, originCode);
    await this.randomDelay(1000, 2000);
  }

  private async dismissOverlays(page: Page): Promise<void> {
    // Dismiss sign-in or notification popups
    const dismissSelectors = [
      'button[aria-label="Zamknij"]',
      'button:has-text("Nie teraz")',
      'button:has-text("Nie, dziękuję")',
    ];
    for (const selector of dismissSelectors) {
      const btn = page.locator(selector).first();
      if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
        await btn.click().catch(() => {});
        await this.randomDelay(500, 1000);
      }
    }
    // Scroll form into view to avoid header overlay interception
    const originInput = page.locator('input[aria-label="Skąd lecisz?"]').first();
    if (await originInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await originInput.scrollIntoViewIfNeeded().catch(() => {});
      await this.randomDelay(300, 500);
    }
  }

  async scrapeFlights(
    originCode: string,
    departureDate?: string,
    returnDate?: string,
  ): Promise<ScrapedFlight[]> {
    return this.withBrowserContext(async (page) => {
      console.log(`Navigating to Google Flights explore for ${originCode}...`);
      await this.navigateAndSetup(page, "https://www.google.com/travel/flights/explore", originCode);

      if (departureDate) {
        await this.setDates(page, departureDate, returnDate);
        await this.randomDelay(2000, 3000);
      }

      await this.scrollForResults(page, 3);

      const flights = await this.extractFlightsFromExplorePage(page, originCode, departureDate, returnDate);
      console.log(`Scraped ${flights.length} flights from Google Flights`);
      return flights;
    });
  }

  async scrapeRoute(
    originCode: string,
    destinationCode: string,
    departureDate: string,
    returnDate?: string,
  ): Promise<ScrapedFlight[]> {
    return this.withBrowserContext(async (page) => {
      const url = this.buildSearchUrl(originCode, destinationCode, departureDate, returnDate);
      console.log(`Scraping route ${originCode} → ${destinationCode} (${departureDate}${returnDate ? ` - ${returnDate}` : ""})...`);

      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      await this.handleConsent(page);
      await page.waitForLoadState("load", { timeout: 15000 }).catch(() => {});
      await this.randomDelay(3000, 5000);

      const flights = await this.extractFlightsFromSearchResults(
        page, originCode, destinationCode, departureDate, returnDate,
      );
      console.log(`Scraped ${flights.length} flights for route ${originCode} → ${destinationCode}`);
      return flights;
    });
  }

  private buildSearchUrl(
    originCode: string,
    destinationCode: string,
    departureDate: string,
    returnDate?: string,
  ): string {
    // Construct Google Flights search URL with protobuf-encoded tfs parameter
    const encodeVarint = (value: number): number[] => {
      const bytes: number[] = [];
      while (value > 0x7f) {
        bytes.push((value & 0x7f) | 0x80);
        value >>>= 7;
      }
      bytes.push(value);
      return bytes;
    };

    const encodeTag = (fieldNumber: number, wireType: number): number[] =>
      encodeVarint((fieldNumber << 3) | wireType);

    const encodeString = (fieldNumber: number, value: string): number[] => {
      const utf8 = new TextEncoder().encode(value);
      return [...encodeTag(fieldNumber, 2), ...encodeVarint(utf8.length), ...utf8];
    };

    const encodeInt = (fieldNumber: number, value: number): number[] =>
      [...encodeTag(fieldNumber, 0), ...encodeVarint(value)];

    const encodeMessage = (fieldNumber: number, data: number[]): number[] =>
      [...encodeTag(fieldNumber, 2), ...encodeVarint(data.length), ...data];

    const buildAirport = (code: string): number[] =>
      [...encodeInt(1, 1), ...encodeString(2, code)];

    const buildLeg = (date: string, origin: string, dest: string): number[] => [
      ...encodeString(2, date),
      ...encodeMessage(13, buildAirport(origin)),
      ...encodeMessage(14, buildAirport(dest)),
    ];

    const tfs: number[] = [
      ...encodeInt(1, 28),
      ...encodeInt(2, returnDate ? 2 : 1),
      ...encodeMessage(3, buildLeg(departureDate, originCode, destinationCode)),
    ];

    if (returnDate) {
      tfs.push(...encodeMessage(3, buildLeg(returnDate, destinationCode, originCode)));
    }

    const bytes = new Uint8Array(tfs);
    const base64 = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    return `https://www.google.com/travel/flights/search?tfs=${base64}&hl=pl&curr=PLN`;
  }

  private async extractFlightsFromSearchResults(
    page: Page,
    originCode: string,
    destinationCode: string,
    departureDate: string,
    returnDate?: string,
  ): Promise<ScrapedFlight[]> {
    // Wait for results to appear
    await page.waitForSelector('li[class*="pIav2d"], div[class*="yR1fYc"], ul.Rk10dc', { timeout: 15000 }).catch(() => {});
    await this.randomDelay(2000, 3000);

    // Scroll to load more
    await this.scrollForResults(page, 2);

    const rawFlights = await page.evaluate(`(() => {
      const flights = [];
      // Google Flights search results - each flight option is in a list item
      const items = document.querySelectorAll('li[class*="pIav2d"], ul.Rk10dc > li');
      items.forEach((item) => {
        try {
          // Departure and arrival times
          const timeEls = item.querySelectorAll('span[aria-label*=":"], div[class*="wtDjR"] span');
          let departureTime = "";
          let arrivalTime = "";
          const allSpans = item.querySelectorAll("span");
          for (const span of allSpans) {
            const text = span.textContent?.trim() || "";
            const timeMatch = text.match(/^(\\d{1,2}:\\d{2})$/);
            if (timeMatch) {
              if (!departureTime) departureTime = timeMatch[1];
              else if (!arrivalTime) arrivalTime = timeMatch[1];
            }
          }

          // Duration
          const durationEls = item.querySelectorAll("div, span");
          let durationMinutes;
          for (const el of durationEls) {
            const text = el.textContent?.trim() || "";
            const durMatch = text.match(/(\\d+)\\s*godz\\.?\\s*(?:(\\d+)\\s*min)?/);
            if (durMatch && !el.querySelector("div, span")) {
              durationMinutes = parseInt(durMatch[1]) * 60 + parseInt(durMatch[2] || "0");
              break;
            }
          }

          // Stops
          let stops = 0;
          for (const el of durationEls) {
            const text = el.textContent?.trim() || "";
            if (text === "Bez przesiadek" || text === "bezpośredni" || text === "Nonstop") {
              stops = 0;
              break;
            }
            const stopsMatch = text.match(/(\\d+)\\s*przesiad/);
            if (stopsMatch) {
              stops = parseInt(stopsMatch[1]);
              break;
            }
          }

          // Airline
          let airline = "Various";
          const airlineSpans = item.querySelectorAll('span[class*="sSHqwe"], div[class*="TQqf0e"] span, span.mv1WYe');
          for (const span of airlineSpans) {
            const text = span.textContent?.trim() || "";
            if (text && text.length > 2 && !text.includes(":") && !text.includes("zł") && !text.includes("godz") && !text.includes("przesiad")) {
              airline = text;
              break;
            }
          }

          // Price
          let price = 0;
          const priceEls = item.querySelectorAll('span[data-gs], span[class*="YMlIz"], div[class*="BVAVmf"]');
          for (const el of priceEls) {
            const text = el.textContent?.trim() || "";
            const priceMatch = text.match(/(\\d[\\d\\s.,]*)\\s*z[łl]/);
            if (priceMatch) {
              price = parseInt(priceMatch[1].replace(/[^\\d]/g, ""));
              break;
            }
          }
          // Fallback: search all text nodes for price
          if (!price) {
            const allText = item.textContent || "";
            const priceMatch = allText.match(/(\\d[\\d\\s.,]*)\\s*z[łl]/);
            if (priceMatch) {
              price = parseInt(priceMatch[1].replace(/[^\\d]/g, ""));
            }
          }

          if (!price || price <= 0) return;

          flights.push({
            departureTime,
            arrivalTime,
            durationMinutes,
            stops,
            airline,
            price,
            currency: "PLN",
          });
        } catch (e) {
          console.warn("Failed to parse flight item:", e);
        }
      });
      return flights;
    })()`);

    // Look up destination info from our data
    const destinationInfo = await this.getDestinationInfo(destinationCode);

    return (rawFlights as Array<Record<string, unknown>>).map((f) => {
      const bookingUrl = `https://www.google.com/travel/flights?q=flights+from+${originCode}+to+${destinationCode}+on+${departureDate}${returnDate ? `+return+${returnDate}` : ""}`;

      return {
        destinationCity: destinationInfo?.city || destinationCode,
        destinationCountry: destinationInfo?.country,
        destinationAirportCode: destinationCode,
        airline: f.airline as string,
        price: f.price as number,
        currency: f.currency as string,
        departureTime: (f.departureTime as string) || undefined,
        arrivalTime: (f.arrivalTime as string) || undefined,
        durationMinutes: f.durationMinutes as number | undefined,
        stops: f.stops as number,
        outboundDate: departureDate,
        returnDate,
        bookingUrl,
      };
    });
  }

  private async getDestinationInfo(code: string): Promise<{ city: string; country: string } | null> {
    try {
      const data = await import("../data/waw-destinations.json");
      const dest = data.continents
        .flatMap((c: { destinations: Array<{ code: string; city: string; country: string }> }) => c.destinations)
        .find((d: { code: string }) => d.code === code);
      return dest ? { city: dest.city, country: dest.country } : null;
    } catch (error) {
      console.error("Failed to load destination info:", error);
      return null;
    }
  }

  private async handleConsent(page: Page): Promise<void> {
    if (!page.url().includes("consent.google.com")) return;

    console.log("Consent page detected, accepting cookies...");
    const acceptBtn = page.locator('button:has-text("Zaakceptuj wszystko")').first();
    await acceptBtn.click({ timeout: 5000 });
    await page.waitForURL(/google\.com\/travel/, { timeout: 15000 });
    console.log("Consent accepted, redirected to:", page.url());
  }

  private async setOriginAirport(page: Page, code: string): Promise<void> {
    try {
      const originInput = page.locator('input[aria-label="Skąd lecisz?"]').first();
      if (!await originInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.warn("Origin input not found");
        return;
      }
      await originInput.click({ timeout: 5000 }).catch(async () => {
        await originInput.click({ force: true });
      });
      await this.randomDelay(800, 1200);

      // After clicking, a dialog opens with a focused combobox — fill it via the active element
      await this.fillActiveAirportInput(page, code);
    } catch (error) {
      console.warn("Could not set origin airport:", error);
      try { await page.keyboard.press("Escape"); } catch {}
    }
  }

  private async setDates(page: Page, departure: string, returnDate?: string): Promise<void> {
    try {
      // Click the date area to open the date picker
      const dateArea = page.locator("div.Kn4yub").first();
      if (!await dateArea.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.warn("Date area not found");
        return;
      }
      await dateArea.click();
      await this.randomDelay(800, 1200);

      // Switch to "Konkretne daty" (specific dates) tab
      const specificTab = page.locator('[role="tab"]:has-text("Konkretne daty")');
      if (await specificTab.isVisible({ timeout: 3000 }).catch(() => false)) {
        await specificTab.click();
        await this.randomDelay(800, 1200);
      }

      // Click departure date on calendar
      const depCell = page.locator(`[data-iso="${departure}"]`).first();
      if (await depCell.count() > 0) {
        await depCell.click({ force: true });
        await this.randomDelay(300, 500);
        console.log(`Selected departure date: ${departure}`);
      }

      if (returnDate) {
        const retCell = page.locator(`[data-iso="${returnDate}"]`).first();
        if (await retCell.count() > 0) {
          await retCell.click({ force: true });
          await this.randomDelay(300, 500);
          console.log(`Selected return date: ${returnDate}`);
        }
      }

      await this.closeDatePicker(page);
    } catch (error) {
      console.warn("Could not set dates:", error);
      try { await page.keyboard.press("Escape"); } catch {}
    }
  }

  private async closeDatePicker(page: Page): Promise<void> {
    const doneBtn = page.locator('button:has-text("Gotowe")');
    if (await doneBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await doneBtn.click();
    } else {
      await page.keyboard.press("Escape");
    }
    await this.randomDelay(1000, 2000);
  }

  private async scrollForResults(page: Page, rounds: number): Promise<void> {
    for (let i = 0; i < rounds; i++) {
      await page.evaluate("window.scrollBy(0, window.innerHeight)");
      await this.randomDelay(1500, 3000);
    }
  }

  private async extractFlightsFromExplorePage(
    page: Page,
    originCode: string,
    departureDate?: string,
    returnDate?: string,
  ): Promise<ScrapedFlight[]> {
    const rawFlights = await page.evaluate(`(() => {
      const flights = [];
      const cards = document.querySelectorAll("li.lPyEac");
      cards.forEach((card) => {
        try {
          const cityEl = card.querySelector("h3");
          const city = cityEl?.textContent?.trim();
          if (!city) return;

          // Extract date range (e.g. "24 maj\u20132 cze")
          const dateEl = card.querySelector(".xyc80b");
          const dateRange = dateEl?.textContent?.trim() || "";

          // Extract price from the PRIMARY row (div.sPjWyb) only
          // This avoids picking up secondary/alternate prices
          const primaryRow = card.querySelector(".sPjWyb");
          if (!primaryRow) return;

          const priceEl = primaryRow.querySelector(".QB2Jof");
          const priceText = priceEl?.textContent?.trim() || "";
          const priceMatch = priceText.match(/(\\d[\\d\\s.,]*)\\s*z\\u0142/);
          if (!priceMatch) return;
          const price = parseInt(priceMatch[1].replace(/[^\\d]/g, ""));
          if (!price || price <= 0) return;

          // Extract stops and duration from the primary row
          const stopsEl = primaryRow.querySelector(".nx0jzf");
          const stopsText = stopsEl?.textContent?.trim() || "";
          let stops = 0;
          if (stopsText && !stopsText.includes("Bez")) {
            const stopsMatch = stopsText.match(/(\\d+)/);
            stops = stopsMatch ? parseInt(stopsMatch[1]) : 1;
          }

          const durationEl = primaryRow.querySelector(".Xq1DAb");
          const durationText = durationEl?.textContent?.trim() || "";
          let durationMinutes;
          const durMatch = durationText.match(/(\\d+)\\s*godz\\.?\\s*(?:(\\d+)\\s*min)?/);
          if (durMatch) {
            durationMinutes = parseInt(durMatch[1]) * 60 + parseInt(durMatch[2] || "0");
          }

          // Extract airline if available
          const airlineEl = card.querySelector(".TQqf0e, .UydJief");
          const airline = airlineEl?.textContent?.trim() || "Various";

          flights.push({
            destinationCity: city,
            airline,
            price,
            currency: "PLN",
            stops,
            durationMinutes,
            outboundDate: dateRange,
          });
        } catch (e) {
          console.warn("Failed to parse explore card:", e);
        }
      });
      return flights;
    })()`);

    return (rawFlights as Array<Record<string, unknown>>).map((f) => {
      const city = f.destinationCity as string;
      // Build a Google Flights search URL for this route
      let bookingUrl = `https://www.google.com/travel/flights?q=flights+from+${encodeURIComponent(originCode)}+to+${encodeURIComponent(city)}`;
      if (departureDate) bookingUrl += `+on+${departureDate}`;
      if (returnDate) bookingUrl += `+return+${returnDate}`;

      return {
        destinationCity: city,
        airline: f.airline as string,
        price: f.price as number,
        currency: f.currency as string,
        stops: f.stops as number,
        durationMinutes: f.durationMinutes as number | undefined,
        outboundDate: f.outboundDate as string | undefined,
        bookingUrl,
      };
    });
  }

  private async randomDelay(min: number, max: number): Promise<void> {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  private async fillActiveAirportInput(page: Page, code: string): Promise<void> {
    // After clicking an airport field, a dialog opens with a focused combobox.
    // Find it via document.activeElement's aria-label and use fill() which properly triggers events.
    const activeLabel = await page.evaluate("document.activeElement?.getAttribute('aria-label') || ''") as string;
    if (activeLabel) {
      const activeInput = page.locator(`input[aria-label="${activeLabel}"]`).first();
      await activeInput.fill(code);
    } else {
      await page.keyboard.type(code, { delay: 100 });
    }
    await this.randomDelay(1500, 2000);

    // Click the first VISIBLE suggestion (there are multiple hidden listboxes on the page)
    const clicked = await page.evaluate(`(() => {
      const items = document.querySelectorAll('ul[role="listbox"] li');
      for (const item of items) {
        if (item.offsetParent !== null) {
          item.click();
          return true;
        }
      }
      return false;
    })()`) as boolean;
    if (clicked) {
      await this.randomDelay(500, 1000);
    }

    await page.keyboard.press("Escape");
    await this.randomDelay(500, 1000);
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
