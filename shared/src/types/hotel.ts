export interface Hotel {
  id: string;
  searchId: string;
  destinationCity: string;
  destinationCountry: string | null;
  name: string;
  pricePerNight: number;
  totalPrice: number;
  currency: string;
  rating: number | null;
  reviewCount: number | null;
  stars: number | null;
  distanceFromCenter: string | null;
  distanceKm: number | null;
  breakfastIncluded: boolean;
  imageUrl: string | null;
  bookingUrl: string | null;
  checkInDate: string | null;
  checkOutDate: string | null;
  createdAt: string;
}

export interface ScrapedHotel {
  name: string;
  pricePerNight?: number;
  totalPrice: number;
  currency: string;
  rating?: number;
  reviewCount?: number;
  stars?: number;
  distanceFromCenter?: string;
  distanceKm?: number;
  breakfastIncluded: boolean;
  imageUrl?: string;
  bookingUrl?: string;
}

export interface HotelFilters {
  enabled: boolean;
  topDestinations?: number;
  minStars?: number;
  minRating?: number;
  maxDistanceKm?: number;
  breakfastIncluded?: boolean;
}
