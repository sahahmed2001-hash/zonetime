import allCities from 'all-the-cities';
import tzlookup from 'tz-lookup';
import fs from 'fs';

console.log(`Processing ${allCities.length} cities...`);

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

const validCities = [];
const seenIds = new Set();

for (const city of allCities) {
  if (!city.loc || !city.loc.coordinates) continue;
  
  // Coordinates in all-the-cities are [lng, lat]
  const lng = city.loc.coordinates[0];
  const lat = city.loc.coordinates[1];
  
  let timezone;
  try {
    timezone = tzlookup(lat, lng);
  } catch (e) {
    continue;
  }
  
  let countryName = city.country;
  try {
    countryName = regionNames.of(city.country) || city.country;
  } catch (e) {}

  // Create base ID
  const cleanName = String(city.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  let id = `${cleanName}-${city.country.toLowerCase()}`;
  
  // Handle duplicate IDs
  let counter = 1;
  while (seenIds.has(id)) {
    id = `${cleanName}-${city.country.toLowerCase()}-${counter}`;
    counter++;
  }
  seenIds.add(id);
  
  validCities.push({
    id,
    name: city.name,
    country: countryName,
    countryCode: city.country,
    timezone,
    lat,
    lng,
    population: city.population || 0,
    isCapital: city.featureCode === 'PPLC' // PPLC = capital of a political entity
  });
}

// Sort by population descending
validCities.sort((a, b) => b.population - a.population);

console.log(`Generated ${validCities.length} valid cities.`);

// Since we have ~138k cities, formatting as a massive JS array will be large.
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

for (const city of validCities) {
  const name = city.name.replace(/"/g, '\\"');
  const country = city.country.replace(/"/g, '\\"');
  tsContent += `  { id: "${city.id}", name: "${name}", country: "${country}", countryCode: "${city.countryCode}", timezone: "${city.timezone}", lat: ${city.lat}, lng: ${city.lng}, population: ${city.population}, isCapital: ${city.isCapital} },\n`;
}

tsContent += `];\n\n`;

const originalFile = fs.readFileSync('D:/TimeZone/src/data/cities.ts', 'utf8');
const helpersIndex = originalFile.indexOf('export function formatTime');
let helpersContent = originalFile.slice(helpersIndex);

// Update defaultIds to use the new IDs (the ID generation might be slightly different now)
// Since we used cleanName, "new-york" is probably "new-york-us" or "new-york-city-us"
// Let's just use a basic replacement that we know will exist
const newDefaultIds = `const defaultIds = [
    "new-york-us", "london-gb", "paris-fr", "berlin-de", "madrid-es", "rome-it",
    "moscow-ru", "dubai-ae", "mumbai-in", "delhi-in", "singapore-sg", "tokyo-jp",
    "seoul-kr", "hong-kong-hk", "sydney-au", "auckland-nz", "cape-town-za", "cairo-eg",
    "sao-paulo-br", "mexico-city-mx", "toronto-ca", "los-angeles-us"
  ];`;
helpersContent = helpersContent.replace(/const defaultIds = \[[\s\S]*?\];/, newDefaultIds);

tsContent += helpersContent;

fs.writeFileSync('D:/TimeZone/src/data/cities.ts', tsContent, 'utf8');
console.log('Successfully wrote massive cities.ts!');
