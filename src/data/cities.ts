export interface CityData {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  timezone: string;
  lat: number;
  lng: number;
  population?: number;
  isCapital?: boolean;
}

export const cities: CityData[] = [
  // North America
  { id: "new-york", name: "New York", country: "United States", countryCode: "US", timezone: "America/New_York", lat: 40.7128, lng: -74.006, population: 8336817, isCapital: false },
  { id: "los-angeles", name: "Los Angeles", country: "United States", countryCode: "US", timezone: "America/Los_Angeles", lat: 34.0522, lng: -118.2437, population: 3979576 },
  { id: "chicago", name: "Chicago", country: "United States", countryCode: "US", timezone: "America/Chicago", lat: 41.8781, lng: -87.6298, population: 2693976 },
  { id: "houston", name: "Houston", country: "United States", countryCode: "US", timezone: "America/Chicago", lat: 29.7604, lng: -95.3698, population: 2320268 },
  { id: "phoenix", name: "Phoenix", country: "United States", countryCode: "US", timezone: "America/Phoenix", lat: 33.4484, lng: -112.074, population: 1680992 },
  { id: "san-francisco", name: "San Francisco", country: "United States", countryCode: "US", timezone: "America/Los_Angeles", lat: 37.7749, lng: -122.4194, population: 873965 },
  { id: "seattle", name: "Seattle", country: "United States", countryCode: "US", timezone: "America/Los_Angeles", lat: 47.6062, lng: -122.3321, population: 737015 },
  { id: "denver", name: "Denver", country: "United States", countryCode: "US", timezone: "America/Denver", lat: 39.7392, lng: -104.9903, population: 715522 },
  { id: "miami", name: "Miami", country: "United States", countryCode: "US", timezone: "America/New_York", lat: 25.7617, lng: -80.1918, population: 467963 },
  { id: "washington-dc", name: "Washington D.C.", country: "United States", countryCode: "US", timezone: "America/New_York", lat: 38.9072, lng: -77.0369, population: 689545, isCapital: true },
  { id: "toronto", name: "Toronto", country: "Canada", countryCode: "CA", timezone: "America/Toronto", lat: 43.6532, lng: -79.3832, population: 2930000 },
  { id: "vancouver", name: "Vancouver", country: "Canada", countryCode: "CA", timezone: "America/Vancouver", lat: 49.2827, lng: -123.1207, population: 631486 },
  { id: "mexico-city", name: "Mexico City", country: "Mexico", countryCode: "MX", timezone: "America/Mexico_City", lat: 19.4326, lng: -99.1332, population: 9209944, isCapital: true },
  { id: "havana", name: "Havana", country: "Cuba", countryCode: "CU", timezone: "America/Havana", lat: 23.1136, lng: -82.3666, population: 2130517, isCapital: true },

  // South America
  { id: "sao-paulo", name: "São Paulo", country: "Brazil", countryCode: "BR", timezone: "America/Sao_Paulo", lat: -23.5505, lng: -46.6333, population: 12325232 },
  { id: "buenos-aires", name: "Buenos Aires", country: "Argentina", countryCode: "AR", timezone: "America/Argentina/Buenos_Aires", lat: -34.6037, lng: -58.3816, population: 3075646, isCapital: true },
  { id: "bogota", name: "Bogotá", country: "Colombia", countryCode: "CO", timezone: "America/Bogota", lat: 4.711, lng: -74.0721, population: 7181469, isCapital: true },
  { id: "lima", name: "Lima", country: "Peru", countryCode: "PE", timezone: "America/Lima", lat: -12.0464, lng: -77.0428, population: 9751717, isCapital: true },
  { id: "santiago", name: "Santiago", country: "Chile", countryCode: "CL", timezone: "America/Santiago", lat: -33.4489, lng: -70.6693, population: 6158080, isCapital: true },
  { id: "rio-de-janeiro", name: "Rio de Janeiro", country: "Brazil", countryCode: "BR", timezone: "America/Sao_Paulo", lat: -22.9068, lng: -43.1729, population: 6748000 },

  // Europe
  { id: "london", name: "London", country: "United Kingdom", countryCode: "GB", timezone: "Europe/London", lat: 51.5074, lng: -0.1278, population: 8982000, isCapital: true },
  { id: "paris", name: "Paris", country: "France", countryCode: "FR", timezone: "Europe/Paris", lat: 48.8566, lng: 2.3522, population: 2161000, isCapital: true },
  { id: "berlin", name: "Berlin", country: "Germany", countryCode: "DE", timezone: "Europe/Berlin", lat: 52.52, lng: 13.405, population: 3748148, isCapital: true },
  { id: "madrid", name: "Madrid", country: "Spain", countryCode: "ES", timezone: "Europe/Madrid", lat: 40.4168, lng: -3.7038, population: 3223334, isCapital: true },
  { id: "rome", name: "Rome", country: "Italy", countryCode: "IT", timezone: "Europe/Rome", lat: 41.9028, lng: 12.4964, population: 2873000, isCapital: true },
  { id: "amsterdam", name: "Amsterdam", country: "Netherlands", countryCode: "NL", timezone: "Europe/Amsterdam", lat: 52.3676, lng: 4.9041, population: 872680, isCapital: true },
  { id: "zurich", name: "Zürich", country: "Switzerland", countryCode: "CH", timezone: "Europe/Zurich", lat: 47.3769, lng: 8.5417, population: 434008 },
  { id: "stockholm", name: "Stockholm", country: "Sweden", countryCode: "SE", timezone: "Europe/Stockholm", lat: 59.3293, lng: 18.0686, population: 975904, isCapital: true },
  { id: "oslo", name: "Oslo", country: "Norway", countryCode: "NO", timezone: "Europe/Oslo", lat: 59.9139, lng: 10.7522, population: 693494, isCapital: true },
  { id: "copenhagen", name: "Copenhagen", country: "Denmark", countryCode: "DK", timezone: "Europe/Copenhagen", lat: 55.6761, lng: 12.5683, population: 794128, isCapital: true },
  { id: "helsinki", name: "Helsinki", country: "Finland", countryCode: "FI", timezone: "Europe/Helsinki", lat: 60.1699, lng: 24.9384, population: 656229, isCapital: true },
  { id: "warsaw", name: "Warsaw", country: "Poland", countryCode: "PL", timezone: "Europe/Warsaw", lat: 52.2297, lng: 21.0122, population: 1793579, isCapital: true },
  { id: "prague", name: "Prague", country: "Czech Republic", countryCode: "CZ", timezone: "Europe/Prague", lat: 50.0755, lng: 14.4378, population: 1309000, isCapital: true },
  { id: "vienna", name: "Vienna", country: "Austria", countryCode: "AT", timezone: "Europe/Vienna", lat: 48.2082, lng: 16.3738, population: 1911191, isCapital: true },
  { id: "lisbon", name: "Lisbon", country: "Portugal", countryCode: "PT", timezone: "Europe/Lisbon", lat: 38.7223, lng: -9.1393, population: 504718, isCapital: true },
  { id: "athens", name: "Athens", country: "Greece", countryCode: "GR", timezone: "Europe/Athens", lat: 37.9838, lng: 23.7275, population: 664046, isCapital: true },
  { id: "moscow", name: "Moscow", country: "Russia", countryCode: "RU", timezone: "Europe/Moscow", lat: 55.7558, lng: 37.6173, population: 12506468, isCapital: true },
  { id: "istanbul", name: "Istanbul", country: "Turkey", countryCode: "TR", timezone: "Europe/Istanbul", lat: 41.0082, lng: 28.9784, population: 15462452 },
  { id: "dublin", name: "Dublin", country: "Ireland", countryCode: "IE", timezone: "Europe/Dublin", lat: 53.3498, lng: -6.2603, population: 544107, isCapital: true },
  { id: "brussels", name: "Brussels", country: "Belgium", countryCode: "BE", timezone: "Europe/Brussels", lat: 50.8503, lng: 4.3517, population: 1208542, isCapital: true },
  { id: "bucharest", name: "Bucharest", country: "Romania", countryCode: "RO", timezone: "Europe/Bucharest", lat: 44.4268, lng: 26.1025, population: 1883425, isCapital: true },
  { id: "kyiv", name: "Kyiv", country: "Ukraine", countryCode: "UA", timezone: "Europe/Kyiv", lat: 50.4501, lng: 30.5234, population: 2884000, isCapital: true },

  // Asia
  { id: "tokyo", name: "Tokyo", country: "Japan", countryCode: "JP", timezone: "Asia/Tokyo", lat: 35.6762, lng: 139.6503, population: 13960000, isCapital: true },
  { id: "shanghai", name: "Shanghai", country: "China", countryCode: "CN", timezone: "Asia/Shanghai", lat: 31.2304, lng: 121.4737, population: 24870895 },
  { id: "beijing", name: "Beijing", country: "China", countryCode: "CN", timezone: "Asia/Shanghai", lat: 39.9042, lng: 116.4074, population: 21542000, isCapital: true },
  { id: "hong-kong", name: "Hong Kong", country: "Hong Kong", countryCode: "HK", timezone: "Asia/Hong_Kong", lat: 22.3193, lng: 114.1694, population: 7482500 },
  { id: "singapore", name: "Singapore", country: "Singapore", countryCode: "SG", timezone: "Asia/Singapore", lat: 1.3521, lng: 103.8198, population: 5850342, isCapital: true },
  { id: "mumbai", name: "Mumbai", country: "India", countryCode: "IN", timezone: "Asia/Kolkata", lat: 19.076, lng: 72.8777, population: 20411274 },
  { id: "delhi", name: "New Delhi", country: "India", countryCode: "IN", timezone: "Asia/Kolkata", lat: 28.6139, lng: 77.209, population: 16787941, isCapital: true },
  { id: "bangalore", name: "Bangalore", country: "India", countryCode: "IN", timezone: "Asia/Kolkata", lat: 12.9716, lng: 77.5946, population: 8443675 },
  { id: "kolkata", name: "Kolkata", country: "India", countryCode: "IN", timezone: "Asia/Kolkata", lat: 22.5726, lng: 88.3639, population: 4496694 },
  { id: "dubai", name: "Dubai", country: "United Arab Emirates", countryCode: "AE", timezone: "Asia/Dubai", lat: 25.2048, lng: 55.2708, population: 3331420 },
  { id: "riyadh", name: "Riyadh", country: "Saudi Arabia", countryCode: "SA", timezone: "Asia/Riyadh", lat: 24.7136, lng: 46.6753, population: 7676654, isCapital: true },
  { id: "bangkok", name: "Bangkok", country: "Thailand", countryCode: "TH", timezone: "Asia/Bangkok", lat: 13.7563, lng: 100.5018, population: 10539000, isCapital: true },
  { id: "seoul", name: "Seoul", country: "South Korea", countryCode: "KR", timezone: "Asia/Seoul", lat: 37.5665, lng: 126.978, population: 9776000, isCapital: true },
  { id: "taipei", name: "Taipei", country: "Taiwan", countryCode: "TW", timezone: "Asia/Taipei", lat: 25.033, lng: 121.5654, population: 2646204, isCapital: true },
  { id: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", countryCode: "MY", timezone: "Asia/Kuala_Lumpur", lat: 3.139, lng: 101.6869, population: 1982112, isCapital: true },
  { id: "jakarta", name: "Jakarta", country: "Indonesia", countryCode: "ID", timezone: "Asia/Jakarta", lat: -6.2088, lng: 106.8456, population: 10562088, isCapital: true },
  { id: "manila", name: "Manila", country: "Philippines", countryCode: "PH", timezone: "Asia/Manila", lat: 14.5995, lng: 120.9842, population: 1780148, isCapital: true },
  { id: "karachi", name: "Karachi", country: "Pakistan", countryCode: "PK", timezone: "Asia/Karachi", lat: 24.8607, lng: 67.0011, population: 14910352 },
  { id: "dhaka", name: "Dhaka", country: "Bangladesh", countryCode: "BD", timezone: "Asia/Dhaka", lat: 23.8103, lng: 90.4125, population: 8906039, isCapital: true },
  { id: "tehran", name: "Tehran", country: "Iran", countryCode: "IR", timezone: "Asia/Tehran", lat: 35.6892, lng: 51.389, population: 8693706, isCapital: true },
  { id: "doha", name: "Doha", country: "Qatar", countryCode: "QA", timezone: "Asia/Qatar", lat: 25.2854, lng: 51.531, population: 956457, isCapital: true },
  { id: "tel-aviv", name: "Tel Aviv", country: "Israel", countryCode: "IL", timezone: "Asia/Jerusalem", lat: 32.0853, lng: 34.7818, population: 451523 },
  { id: "hanoi", name: "Hanoi", country: "Vietnam", countryCode: "VN", timezone: "Asia/Ho_Chi_Minh", lat: 21.0278, lng: 105.8342, population: 8053663, isCapital: true },

  // Africa
  { id: "cairo", name: "Cairo", country: "Egypt", countryCode: "EG", timezone: "Africa/Cairo", lat: 30.0444, lng: 31.2357, population: 9540000, isCapital: true },
  { id: "lagos", name: "Lagos", country: "Nigeria", countryCode: "NG", timezone: "Africa/Lagos", lat: 6.5244, lng: 3.3792, population: 15388000 },
  { id: "johannesburg", name: "Johannesburg", country: "South Africa", countryCode: "ZA", timezone: "Africa/Johannesburg", lat: -26.2041, lng: 28.0473, population: 5783000 },
  { id: "cape-town", name: "Cape Town", country: "South Africa", countryCode: "ZA", timezone: "Africa/Johannesburg", lat: -33.9249, lng: 18.4241, population: 4618000 },
  { id: "nairobi", name: "Nairobi", country: "Kenya", countryCode: "KE", timezone: "Africa/Nairobi", lat: -1.2921, lng: 36.8219, population: 4397073, isCapital: true },
  { id: "casablanca", name: "Casablanca", country: "Morocco", countryCode: "MA", timezone: "Africa/Casablanca", lat: 33.5731, lng: -7.5898, population: 3359818 },
  { id: "addis-ababa", name: "Addis Ababa", country: "Ethiopia", countryCode: "ET", timezone: "Africa/Addis_Ababa", lat: 9.025, lng: 38.7469, population: 3352000, isCapital: true },
  { id: "accra", name: "Accra", country: "Ghana", countryCode: "GH", timezone: "Africa/Accra", lat: 5.6037, lng: -0.187, population: 2291352, isCapital: true },

  // Oceania
  { id: "sydney", name: "Sydney", country: "Australia", countryCode: "AU", timezone: "Australia/Sydney", lat: -33.8688, lng: 151.2093, population: 5312163 },
  { id: "melbourne", name: "Melbourne", country: "Australia", countryCode: "AU", timezone: "Australia/Melbourne", lat: -37.8136, lng: 144.9631, population: 5078193 },
  { id: "brisbane", name: "Brisbane", country: "Australia", countryCode: "AU", timezone: "Australia/Brisbane", lat: -27.4698, lng: 153.0251, population: 2560720 },
  { id: "perth", name: "Perth", country: "Australia", countryCode: "AU", timezone: "Australia/Perth", lat: -31.9505, lng: 115.8605, population: 2059484 },
  { id: "auckland", name: "Auckland", country: "New Zealand", countryCode: "NZ", timezone: "Pacific/Auckland", lat: -36.8485, lng: 174.7633, population: 1657200 },
  { id: "wellington", name: "Wellington", country: "New Zealand", countryCode: "NZ", timezone: "Pacific/Auckland", lat: -41.2866, lng: 174.7756, population: 215400, isCapital: true },
  { id: "honolulu", name: "Honolulu", country: "United States", countryCode: "US", timezone: "Pacific/Honolulu", lat: 21.3069, lng: -157.8583, population: 350395 },
  { id: "anchorage", name: "Anchorage", country: "United States", countryCode: "US", timezone: "America/Anchorage", lat: 61.2181, lng: -149.9003, population: 291247 },
];

/** Get the current time for a timezone */
export function getTimeInTimezone(timezone: string, date?: Date): Date {
  const d = date || new Date();
  const str = d.toLocaleString("en-US", { timeZone: timezone });
  return new Date(str);
}

/** Format time in 12h or 24h format */
export function formatTime(timezone: string, is24Hour: boolean, date?: Date): string {
  const d = date || new Date();
  return d.toLocaleTimeString("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: !is24Hour,
  });
}

/** Format just hours and minutes */
export function formatTimeShort(timezone: string, is24Hour: boolean, date?: Date): string {
  const d = date || new Date();
  return d.toLocaleTimeString("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: !is24Hour,
  });
}

/** Get UTC offset string like "+05:30" or "-08:00" */
export function getUTCOffset(timezone: string, date?: Date): string {
  const d = date || new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    timeZoneName: "shortOffset",
  });
  const parts = formatter.formatToParts(d);
  const tzPart = parts.find((p) => p.type === "timeZoneName");
  if (!tzPart) return "UTC";
  // Format like "GMT+5:30" -> "+05:30"
  const match = tzPart.value.match(/GMT([+-]?)(\d+)?(?::(\d+))?/);
  if (!match) return tzPart.value;
  const sign = match[1] || "+";
  const hours = (match[2] || "0").padStart(2, "0");
  const minutes = (match[3] || "0").padStart(2, "0");
  if (hours === "00" && minutes === "00") return "UTC";
  return `UTC${sign}${hours}:${minutes}`;
}

/** Get the timezone abbreviation like "EST", "IST", etc. */
export function getTimezoneAbbr(timezone: string, date?: Date): string {
  const d = date || new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    timeZoneName: "short",
  });
  const parts = formatter.formatToParts(d);
  const tzPart = parts.find((p) => p.type === "timeZoneName");
  return tzPart?.value || timezone;
}

/** Get the formatted date string */
export function formatDate(timezone: string, date?: Date): string {
  const d = date || new Date();
  return d.toLocaleDateString("en-US", {
    timeZone: timezone,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** Check if it's currently daytime (roughly) in a timezone */
export function isDaytime(timezone: string, date?: Date): boolean {
  const d = date || new Date();
  const hour = parseInt(
    d.toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour: "numeric",
      hour12: false,
    })
  );
  return hour >= 6 && hour < 20;
}

/** Get hour (0-23) in a timezone */
export function getHour(timezone: string, date?: Date): number {
  const d = date || new Date();
  return parseInt(
    d.toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour: "numeric",
      hour12: false,
    })
  );
}

/** Fuzzy search cities by name, country, or timezone */
export function searchCities(query: string): CityData[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();
  
  return cities
    .filter((city) => {
      const name = city.name.toLowerCase();
      const country = city.country.toLowerCase();
      const tz = city.timezone.toLowerCase().replace(/_/g, " ");
      const code = city.countryCode.toLowerCase();
      return (
        name.includes(q) ||
        country.includes(q) ||
        tz.includes(q) ||
        code === q ||
        // Fuzzy: check if query chars appear in order
        fuzzyMatch(q, name)
      );
    })
    .sort((a, b) => {
      // Exact name match first
      const aExact = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bExact = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      // Then by population
      return (b.population || 0) - (a.population || 0);
    })
    .slice(0, 8);
}

/** Simple fuzzy matching — checks if query chars appear in order in target */
function fuzzyMatch(query: string, target: string): boolean {
  let qi = 0;
  for (let i = 0; i < target.length && qi < query.length; i++) {
    if (target[i] === query[qi]) qi++;
  }
  return qi === query.length;
}

/** Get popular/default cities for initial display */
export function getDefaultCities(): CityData[] {
  const defaultIds = [
    "new-york", "london", "tokyo", "sydney", "dubai",
    "singapore", "paris", "san-francisco", "mumbai", "hong-kong",
    "berlin", "toronto", "sao-paulo", "seoul",
  ];
  return defaultIds
    .map((id) => cities.find((c) => c.id === id))
    .filter((c): c is CityData => c !== undefined);
}

/** Convert lat/lng to 3D position on a sphere */
export function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

/** Get the numeric UTC offset in hours for a timezone */
export function getUTCOffsetHours(timezone: string, date?: Date): number {
  const d = date || new Date();
  const utcDate = new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
  const tzDate = new Date(d.toLocaleString("en-US", { timeZone: timezone }));
  return (tzDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
}
