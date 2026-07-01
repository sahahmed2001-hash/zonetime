const fs = require('fs');
const path = require('path');
const ct = require('city-timezones');

async function main() {
  console.log('Building large city database...');
  
  // 1. Fetch real capitals if possible
  let capitals = new Set();
  try {
    const res = await fetch('https://restcountries.com/v3.1/all?fields=capital');
    const data = await res.json();
    data.forEach(d => {
      if (d.capital && d.capital.length > 0) {
        capitals.add(d.capital[0].toLowerCase());
      }
    });
    console.log(`Fetched ${capitals.size} real capitals.`);
  } catch (e) {
    console.log('Could not fetch capitals, falling back to heuristics.');
  }

  // 2. Filter & select cities
  const all = ct.cityMapping;
  const largestPerCountry = new Map();
  
  all.forEach(c => {
    if (!largestPerCountry.has(c.iso2)) {
      largestPerCountry.set(c.iso2, c);
    } else {
      if ((c.pop || 0) > (largestPerCountry.get(c.iso2).pop || 0)) {
        largestPerCountry.set(c.iso2, c);
      }
    }
  });

  let selected = [];
  all.forEach(c => {
    // Include if pop > 100k or if it's the largest in its country or if it's a known capital
    const isCap = capitals.has((c.city_ascii || c.city).toLowerCase());
    if ((c.pop || 0) > 80000 || largestPerCountry.get(c.iso2) === c || isCap) {
      selected.push(c);
    }
  });

  // Remove exact duplicates by name + iso2
  const unique = new Map();
  selected.forEach(c => {
    const key = c.city_ascii + '|' + c.iso2;
    if (!unique.has(key)) {
      unique.set(key, c);
    } else {
      if ((c.pop || 0) > (unique.get(key).pop || 0)) {
         unique.set(key, c);
      }
    }
  });

  // Generate array string
  const finalCities = Array.from(unique.values()).sort((a,b) => (b.pop || 0) - (a.pop || 0));
  
  let arrayString = 'export const cities: CityData[] = [\n';
  finalCities.forEach(c => {
    const id = (c.city_ascii || c.city).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const isCap = capitals.has((c.city_ascii || c.city).toLowerCase());
    
    // Fallback timezone if missing (very rare)
    let tz = c.timezone;
    if (!tz) tz = 'UTC';

    arrayString += `  { id: "${id}", name: ${JSON.stringify(c.city)}, country: ${JSON.stringify(c.country)}, countryCode: "${c.iso2}", timezone: "${tz}", lat: ${c.lat}, lng: ${c.lng}, population: ${c.pop || 0}, isCapital: ${isCap ? 'true' : 'false'} },\n`;
  });
  arrayString += '];';

  console.log(`Generated ${finalCities.length} cities.`);

  // 3. Inject into src/data/cities.ts
  const citiesPath = path.join(__dirname, '../src/data/cities.ts');
  let content = fs.readFileSync(citiesPath, 'utf8');

  // Replace array
  content = content.replace(/export const cities: CityData\[\] = \[[\s\S]*?\];/m, arrayString);

  // Replace searchCities
  const newSearch = `export function searchCities(query: string): CityData[] {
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
        fuzzyMatch(q, name)
      );
    })
    .sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      
      // 1. Exact Match
      const aExact = aName === q ? 1 : 0;
      const bExact = bName === q ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;
      
      // 2. Starts With Match
      const aStarts = aName.startsWith(q) ? 1 : 0;
      const bStarts = bName.startsWith(q) ? 1 : 0;
      if (aStarts !== bStarts) return bStarts - aStarts;

      // 3. Country Match Exact
      const aCountry = a.country.toLowerCase() === q ? 1 : 0;
      const bCountry = b.country.toLowerCase() === q ? 1 : 0;
      if (aCountry !== bCountry) return bCountry - aCountry;
      
      // 4. Capital + Population score
      const aCapital = a.isCapital ? 1 : 0;
      const bCapital = b.isCapital ? 1 : 0;
      
      const aScore = (aCapital * 100000000) + (a.population || 0);
      const bScore = (bCapital * 100000000) + (b.population || 0);
      
      return bScore - aScore;
    })
    .slice(0, 15);
}`;

  content = content.replace(/export function searchCities\([\s\S]*?\}\n(?=\n\/\*\* Simple fuzzy)/m, newSearch + '\n');

  fs.writeFileSync(citiesPath, content);
  console.log('Successfully injected new cities and updated search logic.');
}

main();
