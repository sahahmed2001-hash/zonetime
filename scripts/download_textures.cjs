const fs = require('fs');
const https = require('https');
const path = require('path');

const textures = [
  { name: 'earth-blue-marble.jpg', url: 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg' },
  { name: 'earth-water.png', url: 'https://unpkg.com/three-globe/example/img/earth-water.png' },
  { name: 'earth-night.jpg', url: 'https://unpkg.com/three-globe/example/img/earth-night.jpg' },
  { name: 'earth-topology.png', url: 'https://unpkg.com/three-globe/example/img/earth-topology.png' },
  { name: 'earth-clouds.png', url: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png' },
];

const destDir = path.join(__dirname, '../public/textures');
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

async function download(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        return download(response.headers.location, dest).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
      }
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => reject(err));
    });
  });
}

async function run() {
  for (const t of textures) {
    const dest = path.join(destDir, t.name);
    console.log(`Downloading ${t.name}...`);
    try {
      await download(t.url, dest);
      console.log(`Successfully downloaded ${t.name}`);
    } catch (e) {
      console.error(`Error downloading ${t.name}:`, e);
    }
  }
}

run();
