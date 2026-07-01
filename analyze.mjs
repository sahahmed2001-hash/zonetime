import ct from 'city-timezones';
import fs from 'fs';

const cityMapping = ct.cityMapping;
console.log(`Total cities: ${cityMapping.length}`);

// Sort by population descending
const sorted = cityMapping.sort((a, b) => (b.pop || 0) - (a.pop || 0));

// Filter out cities with invalid timezone
const valid = sorted.filter(c => c.timezone);
console.log(`Valid timezones: ${valid.length}`);

console.log('Top 5:');
console.log(valid.slice(0, 5));

const top3000 = valid.slice(0, 3000);
console.log(`Top 3000 population threshold: ${top3000[2999].pop}`);
