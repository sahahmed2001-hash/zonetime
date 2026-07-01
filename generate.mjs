import ct from 'city-timezones';
import fs from 'fs';

const cityMapping = ct.cityMapping;

// Filter out invalid timezones
let validCities = cityMapping.filter(c => c.timezone && c.city && c.country && c.iso2);

// Sort by population descending
validCities.sort((a, b) => (b.pop || 0) - (a.pop || 0));

const selectedCities = new Map();

// 1. Select the top 10 cities from EACH country to ensure global coverage
const countryCounts = {};
for (const city of validCities) {
  if (!countryCounts[city.iso2]) {
    countryCounts[city.iso2] = 0;
  }
  if (countryCounts[city.iso2] < 10) {
    const id = String(city.city_ascii || city.city).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + String(city.iso2).toLowerCase();
    if (!selectedCities.has(id)) {
      selectedCities.set(id, city);
      countryCounts[city.iso2]++;
    }
  }
}

// 2. Fill the rest of the quota up to ~2500 cities by global population
for (const city of validCities) {
  if (selectedCities.size >= 2500) break;
  const id = String(city.city_ascii || city.city).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + String(city.iso2).toLowerCase();
  if (!selectedCities.has(id)) {
    selectedCities.set(id, city);
  }
}

// Convert to array and sort by population again
const finalCities = Array.from(selectedCities.values()).sort((a, b) => (b.pop || 0) - (a.pop || 0));

console.log(`Selected ${finalCities.length} cities.`);

// Generate the TypeScript file content
let tsContent = `export interface CityData {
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

export const cities: CityData[] = [\n`;

for (const city of finalCities) {
  const id = String(city.city_ascii || city.city).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + String(city.iso2).toLowerCase();
  const name = city.city.replace(/"/g, '\\"');
  const country = city.country.replace(/"/g, '\\"');
  tsContent += `  { id: "${id}", name: "${name}", country: "${country}", countryCode: "${city.iso2}", timezone: "${city.timezone}", lat: ${city.lat}, lng: ${city.lng}, population: ${city.pop || 0}, isCapital: false },\n`;
}

tsContent += `];\n\n`;

const originalFile = fs.readFileSync('D:/TimeZone/src/data/cities.ts', 'utf8');
const helpersIndex = originalFile.indexOf('export function formatTime');
let helpersContent = originalFile.slice(helpersIndex);

// Replace defaultIds in helpersContent with the new formatted IDs
const defaultIdsMatch = /const defaultIds = \[[\s\S]*?\];/;
const newDefaultIds = `const defaultIds = [
    "new-york-us", "london-gb", "paris-fr", "berlin-de", "madrid-es", "rome-it",
    "moscow-ru", "dubai-ae", "mumbai-in", "delhi-in", "singapore-sg", "tokyo-jp",
    "seoul-kr", "hong-kong-hk", "sydney-au", "auckland-nz", "cape-town-za", "cairo-eg",
    "sao-paulo-br", "mexico-city-mx", "toronto-ca", "los-angeles-us"
  ];`;
helpersContent = helpersContent.replace(defaultIdsMatch, newDefaultIds);

tsContent += helpersContent;

fs.writeFileSync('D:/TimeZone/src/data/cities.ts', tsContent, 'utf8');
console.log('Successfully wrote D:/TimeZone/src/data/cities.ts');
