// Rasterizes the icon SVGs into all sizes the spec requires.
// Run: node assets/icon-design/generate.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const here = __dirname;
const images = path.join(here, '..', 'images');
const exports_ = path.join(here, 'exports');
fs.mkdirSync(exports_, { recursive: true });

const iconSvg = path.join(here, 'icon.svg');
const adaptiveSvg = path.join(here, 'adaptive-icon.svg');

async function main() {
  // App assets used by Expo
  await sharp(iconSvg, { density: 300 }).resize(1024, 1024).png().toFile(path.join(images, 'icon.png'));
  await sharp(adaptiveSvg, { density: 300 }).resize(1024, 1024).png().toFile(path.join(images, 'adaptive-icon.png'));
  await sharp(iconSvg, { density: 300 }).resize(48, 48).png().toFile(path.join(images, 'favicon.png'));

  // Store / platform exports per spec
  for (const size of [1024, 180, 120, 48]) {
    await sharp(iconSvg, { density: 300 })
      .resize(size, size)
      .png()
      .toFile(path.join(exports_, `icon-${size}.png`));
  }

  console.log('All icons generated.');
}

main().catch((e) => { console.error(e); process.exit(1); });
