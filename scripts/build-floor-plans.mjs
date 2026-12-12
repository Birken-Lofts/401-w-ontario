/**
 * Converts the 27 unique unit floor plan PNGs from reference/Floor-Plan/units/
 * into trimmed, web-optimized WebP thumbnails (<=700px) and lightbox images
 * (<=1600px) under public/images/floor-plans/.
 *
 * Units 201-215 share identical layouts with floors 3 (301-315) and 4 (401-415),
 * so each unique layout is emitted once as unit-<id>.webp and unit-<id>-large.webp.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC_DIR = path.resolve('reference/Floor-Plan/units');
const OUT_DIR = path.resolve('public/images/floor-plans');

const UNIQUE_LAYOUTS = [
  101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112,
  201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215,
];

fs.mkdirSync(OUT_DIR, { recursive: true });

let totalBytes = 0;

for (const unit of UNIQUE_LAYOUTS) {
  const srcPath = path.join(SRC_DIR, `Unit ${unit}.png`);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source floor plan: ${srcPath}`);
  }

  const trimmed = sharp(srcPath).trim({ threshold: 10 });

  const thumbPath = path.join(OUT_DIR, `unit-${unit}.webp`);
  const largePath = path.join(OUT_DIR, `unit-${unit}-large.webp`);

  const thumb = await trimmed
    .clone()
    .resize({ width: 700, height: 700, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer();

  const large = await trimmed
    .clone()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();

  fs.writeFileSync(thumbPath, thumb);
  fs.writeFileSync(largePath, large);
  totalBytes += thumb.length + large.length;
}

console.log(
  `Generated ${UNIQUE_LAYOUTS.length * 2} WebP files in ${path.relative(process.cwd(), OUT_DIR)} (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`,
);
