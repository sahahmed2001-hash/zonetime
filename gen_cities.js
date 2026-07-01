import { cityMapping } from 'city-timezones';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let allCities = cityMapping.filter(c => c.timezone && c.lat && c.lng && c.city && c.country && c.pop > 1000000);
allCities.sort((a, b) => (b.pop || 0) - (a.pop || 0));
let selected = allCities.slice(0, 450);

// Add default cities just in case they are missing due to filtering
const mustHave = ['New York', 'London', 'Tokyo', 'Sydney', 'Dubai', 'Paris', 'San Francisco', 'Singapore', 'Hong Kong'];
const additional = cityMapping.filter(c => mustHave.includes(c.city) && !selected.find(s => s.city === c.city));
selected.push(...additional);

const tsContent = `export interface CityData {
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
${selected.map(c => `  { id: "${c.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}", name: "${c.city}", country: "${c.country}", countryCode: "${c.iso2 || ''}", timezone: "${c.timezone}", lat: ${c.lat}, lng: ${c.lng}, population: ${c.pop} }`).join(',\n')}
];

export function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return [x, y, z];
}

export function isDaytime(timezone: string): boolean {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      hour12: false,
    });
    const hour = parseInt(formatter.format(new Date()), 10);
    return hour >= 6 && hour < 18; // 6 AM to 6 PM
  } catch (e) {
    return true; // fallback
  }
}

export function getDefaultCities(): CityData[] {
  const defaultIds = ['new-york', 'london', 'tokyo', 'sydney', 'dubai', 'paris'];
  const defaults = cities.filter((c) => defaultIds.includes(c.id));
  
  if (defaults.length < 6) {
    return cities.slice(0, 6);
  }
  return defaults;
}
`;

fs.writeFileSync(path.join(__dirname, 'src/data/cities.ts'), tsContent);
console.log('Successfully generated ' + selected.length + ' cities in src/data/cities.ts');
