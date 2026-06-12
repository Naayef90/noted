// Generates Android launcher mipmaps (legacy + adaptive) from the icon SVGs.
// Run: node assets/icon-design/generate-android.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const here = __dirname;
const res = path.join(here, '..', '..', 'android', 'app', 'src', 'main', 'res');
const iconSvg = path.join(here, 'icon.svg');
const adaptiveSvg = path.join(here, 'adaptive-icon.svg');

// dp → px per density bucket
const DENSITIES = {
  'mdpi': 1,
  'hdpi': 1.5,
  'xhdpi': 2,
  'xxhdpi': 3,
  'xxxhdpi': 4,
};
const LAUNCHER_DP = 48;   // legacy icon size
const ADAPTIVE_DP = 108;  // adaptive foreground layer size

function circleMask(size) {
  const r = size / 2;
  return Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${r}" cy="${r}" r="${r}" fill="#fff"/></svg>`
  );
}

async function main() {
  for (const [bucket, scale] of Object.entries(DENSITIES)) {
    const dir = path.join(res, `mipmap-${bucket}`);
    fs.mkdirSync(dir, { recursive: true });

    const launcherPx = Math.round(LAUNCHER_DP * scale);
    const adaptivePx = Math.round(ADAPTIVE_DP * scale);

    // Legacy square icon
    const square = await sharp(iconSvg, { density: 300 }).resize(launcherPx, launcherPx).png().toBuffer();
    fs.writeFileSync(path.join(dir, 'ic_launcher.png'), square);

    // Legacy round icon (circle-masked)
    const round = await sharp(square)
      .composite([{ input: circleMask(launcherPx), blend: 'dest-in' }])
      .png()
      .toBuffer();
    fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), round);

    // Adaptive foreground layer (artwork already inside safe zone in the SVG)
    await sharp(adaptiveSvg, { density: 300 })
      .resize(adaptivePx, adaptivePx)
      .png()
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  // Adaptive icon XML (Android 8+) — solid brand-orange background layer
  const anydpi = path.join(res, 'mipmap-anydpi-v26');
  fs.mkdirSync(anydpi, { recursive: true });
  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/iconBackground"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anydpi, 'ic_launcher.xml'), adaptiveXml);
  fs.writeFileSync(path.join(anydpi, 'ic_launcher_round.xml'), adaptiveXml);

  console.log('Android launcher icons generated.');
}

main().catch((e) => { console.error(e); process.exit(1); });
