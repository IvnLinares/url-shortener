import sharp from "sharp";
import { writeFileSync } from "node:fs";

const ICON_PATH =
  "M419.5 96c-16.6 0-32.7 4.5-46.8 12.7-15.8-16-34.2-29.4-54.5-39.5 28.2-24 64.1-37.2 101.3-37.2 86.4 0 156.5 70 156.5 156.5 0 41.5-16.5 81.3-45.8 110.6l-71.1 71.1c-29.3 29.3-69.1 45.8-110.6 45.8-86.4 0-156.5-70-156.5-156.5 0-1.5 0-3 .1-4.5 .5-17.7 15.2-31.6 32.9-31.1s31.6 15.2 31.1 32.9c0 .9 0 1.8 0 2.6 0 51.1 41.4 92.5 92.5 92.5 24.5 0 48-9.7 65.4-27.1l71.1-71.1c17.3-17.3 27.1-40.9 27.1-65.4 0-51.1-41.4-92.5-92.5-92.5zM275.2 173.3c-1.9-.8-3.8-1.9-5.5-3.1-12.6-6.5-27-10.2-42.1-10.2-24.5 0-48 9.7-65.4 27.1L91.1 258.2c-17.3 17.3-27.1 40.9-27.1 65.4 0 51.1 41.4 92.5 92.5 92.5 16.5 0 32.6-4.4 46.7-12.6 15.8 16 34.2 29.4 54.6 39.5-28.2 23.9-64 37.2-101.3 37.2-86.4 0-156.5-70-156.5-156.5 0-41.5 16.5-81.3 45.8-110.6l71.1-71.1c29.3-29.3 69.1-45.8 110.6-45.8 86.6 0 156.5 70.6 156.5 156.9 0 1.3 0 2.6 0 3.9-.4 17.7-15.1 31.6-32.8 31.2s-31.6-15.1-31.2-32.8c0-.8 0-1.5 0-2.3 0-33.7-18-63.3-44.8-79.6z";

function iconSvg(size, { bg = "#0a0a0a", fg = "#f4f4f5" } = {}) {
  const scale = (size * 0.58) / 576;
  const w = 576 * scale;
  const h = 512 * scale;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  const radius = size * 0.22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="${bg}" />
  <g transform="translate(${x},${y}) scale(${scale})">
    <path d="${ICON_PATH}" fill="${fg}" />
  </g>
</svg>`;
}

const outDir = "public";

// Standalone favicon.svg (used directly by modern browsers)
writeFileSync(`${outDir}/favicon.svg`, iconSvg(64));

const sizes = [16, 32, 180, 192, 512];
for (const size of sizes) {
  const svg = iconSvg(size);
  await sharp(Buffer.from(svg)).png().toFile(`${outDir}/icon-${size}.png`);
}

// apple-touch-icon needs an opaque background and no transparency issues
await sharp(Buffer.from(iconSvg(180))).png().toFile(`${outDir}/apple-touch-icon.png`);

// Social share image (Open Graph / Twitter card), 1200x630
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#08080a" />
  <circle cx="1080" cy="60" r="220" fill="rgba(255,255,255,0.05)" />
  <circle cx="90" cy="580" r="260" fill="rgba(255,255,255,0.05)" />
  <g transform="translate(150,206)">
    <rect width="140" height="140" rx="32" fill="#f4f4f5" />
    <g transform="translate(29,34) scale(0.146)">
      <path d="${ICON_PATH}" fill="#08080a" />
    </g>
  </g>
  <text x="330" y="290" font-family="Arial, sans-serif" font-size="72" font-weight="700" fill="#f4f4f5">URL Shortener</text>
  <text x="330" y="345" font-family="Arial, sans-serif" font-size="30" fill="#a1a1aa">Acorta links gratis, 100% en GitHub Pages</text>
</svg>`;
await sharp(Buffer.from(ogSvg)).png().toFile(`${outDir}/og-image.png`);

console.log("Icons generated in", outDir);
