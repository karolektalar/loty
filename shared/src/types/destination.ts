export interface WawDestination {
  code: string;
  city: string;
  country: string;
}

export interface DestinationContinent {
  name: string;
  destinations: WawDestination[];
}

export interface DestinationMap {
  originCode: string;
  continents: DestinationContinent[];
}
