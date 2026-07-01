import { cityMapping } from 'city-timezones';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let allCities = cityMapping.filter(c => c.timezone && c.lat && c.lng && c.city && c.country && c.pop > 1000000);
allCities.sort((a, b) => (b.pop || 0) - (a.pop || 0));
let selected = allCities.slice(0, 450);

const mustHave = ['New York', 'London', 'Tokyo', 'Sydney', 'Dubai', 'Paris', 'San Francisco', 'Singapore', 'Hong Kong'];
const additional = cityMapping.filter(c => mustHave.includes(c.city) && !selected.find(s => s.city === c.city));
selected.push(...additional);

const citiesStr = `export const cities: CityData[] = [\n` + 
  selected.map(c => `  { id: "${c.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}", name: "${c.city.replace(/"/g, '\\"')}", country: "${c.country.replace(/"/g, '\\"')}", countryCode: "${c.iso2 || ''}", timezone: "${c.timezone}", lat: ${c.lat}, lng: ${c.lng}, population: ${c.pop} }`).join(',\n') +
  `\n];\n`;

const citiesPath = path.join(__dirname, 'src/data/cities.ts');
const originalContent = fs.readFileSync(citiesPath, 'utf8');

// Find the boundaries of the export const cities: CityData[] = [ ... ];
const regex = /export const cities:\s*CityData\[\]\s*=\s*\[[\s\S]*?\];/;
const newContent = originalContent.replace(regex, citiesStr.trim() + ';');

fs.writeFileSync(citiesPath, newContent);
console.log('Successfully injected ' + selected.length + ' cities into src/data/cities.ts');
