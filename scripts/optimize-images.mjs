// Converts all raster images in public/images to resized, compressed WebP.
// Usage: node scripts/optimize-images.mjs
// Re-run whenever new images are added to public/images.
import sharp from 'sharp';
import { readdir, stat, unlink } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';

const ROOT = 'public/images';

const MAX_WIDTH = (rel) => {
  if (rel.startsWith('hero')) return 1920;
  if (rel.startsWith('cyberpro-hero')) return 1920;
  if (rel.startsWith('cyberpro_story')) return 1100;
  if (rel.startsWith('faculty')) return 800;
  if (rel.startsWith('programs')) return 900;
  if (rel.startsWith('events')) return 1400;
  return 1600;
};

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(p)));
    else files.push(p);
  }
  return files;
}

const raster = /\.(png|jpe?g)$/i;
let totalBefore = 0;
let totalAfter = 0;

const files = await walk(ROOT);
for (const file of files) {
  const ext = extname(file).toLowerCase();
  if (!raster.test(file)) continue;
  const rel = file.slice(ROOT.length + 1);
  const width = MAX_WIDTH(rel.replace(/\\/g, '/'));
  const before = (await stat(file)).size;
  const out = file.slice(0, -ext.length) + '.webp';
  await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
  const after = (await stat(out)).size;
  await unlink(file);
  totalBefore += before;
  totalAfter += after;
  console.log(`${rel} -> ${basename(out)}  ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`);
}
console.log(`\nTotal: ${(totalBefore / 1024 / 1024).toFixed(1)}MB -> ${(totalAfter / 1024 / 1024).toFixed(1)}MB`);
