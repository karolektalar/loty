import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import type { ScrapedHotel, HotelFilters } from "@loty/shared";
import { existsSync, unlinkSync } from "fs";
import { join } from "path";

const SESSION_FILE = join(import.meta.dir, "../../data/booking-session.json");

export class HotelScraperService {
  private browser: Browser | null = null;

  private async getBrowser(headless = true): Promise<Browser> {
    if (!this.browser || !this.browser.isConnected()) {
      this.browser = await chromium.launch({
        headless,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
    }
    return this.browser;
  }

  private async withBrowserContext<T>(fn: (page: Page, context: BrowserContext) => Promise<T>): Promise<T> {
    const browser = await this.getBrowser();
    const contextOptions: Record<string, unknown> = {
      userAgent:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      locale: "pl-PL",
      viewport: { width: 1920, height: 1080 },
    };

    if (this.hasSession()) {
      contextOptions.storageState = SESSION_FILE;
    }

    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    try {
      return await fn(page, context);
    } finally {
      await context.close();
    }
  }

  private async randomDelay(min: number, max: number): Promise<void> {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  private async scrollForResults(page: Page, rounds: number): Promise<void> {
    for (let i = 0; i < rounds; i++) {
      await page.evaluate("window.scrollBy(0, window.innerHeight)");
      await this.randomDelay(1500, 3000);
    }
  }

  private async handleCookieConsent(page: Page): Promise<void> {
    try {
      const acceptBtn = page.locator('button#onetrust-accept-btn-handler').first();
      if (await acceptBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await acceptBtn.click();
        await this.randomDelay(500, 1000);
      }
    } catch {}
  }

  private buildBookingUrl(
    city: string,
    checkIn: string,
    checkOut: string,
    passengers: number,
    filters: HotelFilters,
  ): string {
    const params = new URLSearchParams({
      ss: city,
      checkin: checkIn,
      checkout: checkOut,
      group_adults: String(passengers),
      no_rooms: "1",
      group_children: "0",
    });

    const nfltParts: string[] = [];

    const minStars = filters.minStars ?? 4;
    for (let s = minStars; s <= 5; s++) {
      nfltParts.push(`class=${s}`);
    }

    const minRating = filters.minRating ?? 8.0;
    nfltParts.push(`review_score=${Math.round(minRating * 10)}`);

    if (filters.breakfastIncluded !== false) {
      nfltParts.push("mealplan=1");
    }

    if (nfltParts.length > 0) {
      params.set("nflt", nfltParts.join(";"));
    }

    return `https://www.booking.com/searchresults.pl.html?${params.toString()}`;
  }

  async scrapeHotels(
    city: string,
    country: string | null,
    checkIn: string,
    checkOut: string,
    passengers: number,
    filters: HotelFilters,
  ): Promise<ScrapedHotel[]> {
    return this.withBrowserContext(async (page) => {
      const url = this.buildBookingUrl(city, checkIn, checkOut, passengers, filters);
      console.log(`Navigating to Booking.com for ${city}...`);

      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      await this.handleCookieConsent(page);
      await page.waitForLoadState("load", { timeout: 15000 }).catch(() => {});
      await this.randomDelay(3000, 5000);

      await page.waitForSelector('[data-testid="property-card"]', { timeout: 15000 }).catch(() => {});
      await this.scrollForResults(page, 3);

      const maxDistanceKm = filters.maxDistanceKm ?? 3;

      const rawHotels = await page.evaluate(`(() => {
        const hotels = [];
        const cards = document.querySelectorAll('[data-testid="property-card"]');
        cards.forEach((card) => {
          try {
            const nameEl = card.querySelector('[data-testid="title"]');
            const name = nameEl?.textContent?.trim();
            if (!name) return;

            // Rating
            let rating = null;
            let reviewCount = null;
            const scoreEl = card.querySelector('[data-testid="review-score"]');
            if (scoreEl) {
              const scoreText = scoreEl.textContent || "";
              const scoreMatch = scoreText.match(/(\\d[\\d,.]*)/)
              if (scoreMatch) {
                rating = parseFloat(scoreMatch[1].replace(",", "."));
              }
              const countMatch = scoreText.match(/(\\d[\\d\\s.]*)\\s*(?:opinii|recenzji|ocen)/i);
              if (countMatch) {
                reviewCount = parseInt(countMatch[1].replace(/[^\\d]/g, ""));
              }
            }

            // Stars
            let stars = null;
            const starsEl = card.querySelector('[data-testid="rating-stars"]');
            if (starsEl) {
              const starSpans = starsEl.querySelectorAll("span");
              stars = starSpans.length || null;
            }

            // Distance
            let distanceFromCenter = null;
            let distanceKm = null;
            const distanceEl = card.querySelector('[data-testid="distance"]');
            if (distanceEl) {
              distanceFromCenter = distanceEl.textContent?.trim() || null;
              if (distanceFromCenter) {
                const kmMatch = distanceFromCenter.match(/(\\d[\\d,.]*)\\s*km/);
                const mMatch = distanceFromCenter.match(/(\\d+)\\s*m\\b/);
                if (kmMatch) {
                  distanceKm = parseFloat(kmMatch[1].replace(",", "."));
                } else if (mMatch) {
                  distanceKm = parseInt(mMatch[1]) / 1000;
                }
              }
            }

            // Price
            let totalPrice = 0;
            const priceEl = card.querySelector('[data-testid="price-and-discounted-price"]');
            if (priceEl) {
              const priceText = priceEl.textContent || "";
              const priceMatch = priceText.match(/(\\d[\\d\\s.,]*)\\s*(?:zł|PLN)/);
              if (priceMatch) {
                totalPrice = parseInt(priceMatch[1].replace(/[^\\d]/g, ""));
              }
            }
            if (!totalPrice) return;

            // Breakfast
            let breakfastIncluded = false;
            const mealEl = card.querySelector('[data-testid="meal-plan"]');
            if (mealEl) {
              const mealText = (mealEl.textContent || "").toLowerCase();
              breakfastIncluded = mealText.includes("śniadanie") || mealText.includes("breakfast");
            }

            // Image
            let imageUrl = null;
            const imgEl = card.querySelector('img[data-testid="image"]');
            if (imgEl) {
              imageUrl = imgEl.getAttribute("src") || null;
            }

            // Booking URL
            let bookingUrl = null;
            const linkEl = card.querySelector('a[data-testid="title-link"]');
            if (linkEl) {
              bookingUrl = linkEl.getAttribute("href") || null;
              if (bookingUrl && !bookingUrl.startsWith("http")) {
                bookingUrl = "https://www.booking.com" + bookingUrl;
              }
            }

            hotels.push({
              name,
              totalPrice,
              currency: "PLN",
              rating,
              reviewCount,
              stars,
              distanceFromCenter,
              distanceKm,
              breakfastIncluded,
              imageUrl,
              bookingUrl,
            });
          } catch (e) {
            console.warn("Failed to parse hotel card:", e);
          }
        });
        return hotels;
      })()`);

      const scrapedHotels = (rawHotels as ScrapedHotel[]).filter((h) => {
        if (maxDistanceKm && h.distanceKm != null && h.distanceKm > maxDistanceKm) {
          return false;
        }
        return true;
      });

      console.log(`Scraped ${scrapedHotels.length} hotels for ${city} (filtered from ${(rawHotels as unknown[]).length})`);
      return scrapedHotels;
    });
  }

  async startLoginSession(): Promise<void> {
    // Close existing browser to open a headed one
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }

    const browser = await chromium.launch({
      headless: false,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      locale: "pl-PL",
      viewport: { width: 1280, height: 800 },
    });

    const page = await context.newPage();

    try {
      await page.goto("https://www.booking.com/signin.html", { waitUntil: "domcontentloaded", timeout: 30000 });
      await this.handleCookieConsent(page);

      console.log("Waiting for user to log in to Booking.com (5 min timeout)...");

      // Wait for login to complete - user will be redirected away from signin
      await page.waitForURL((url) => !url.toString().includes("signin"), { timeout: 300000 });
      await this.randomDelay(2000, 3000);

      // Ensure data directory exists
      const dataDir = join(import.meta.dir, "../../data");
      const { mkdirSync } = await import("fs");
      mkdirSync(dataDir, { recursive: true });

      // Save session
      const state = await context.storageState();
      const { writeFileSync } = await import("fs");
      writeFileSync(SESSION_FILE, JSON.stringify(state, null, 2));
      console.log("Booking.com session saved successfully");
    } finally {
      await context.close();
      await browser.close();
      // Reset browser reference so next scrape creates a headless one
      this.browser = null;
    }
  }

  hasSession(): boolean {
    return existsSync(SESSION_FILE);
  }

  clearSession(): void {
    if (existsSync(SESSION_FILE)) {
      unlinkSync(SESSION_FILE);
      console.log("Booking.com session cleared");
    }
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
