// Converts the screenshots listed in public/data/images.json (written by `ds-fidelity site-data`)
// to WebP: full width, plus a 640px thumbnail of the top 16:10 of the page.
//
//   node scripts/images.mjs <results-dir> <reference-pages-dir>
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const [resultsDir, pagesDir] = process.argv.slice(2);
if (!resultsDir || !pagesDir) {
  console.error("usage: node scripts/images.mjs <results-dir> <reference-pages-dir>");
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, "../public");
/** images.json keys are "runs/<run id>" and "tasks/<page>" */
const SOURCES = { runs: resultsDir, tasks: pagesDir };
const keys = Object.keys(JSON.parse(readFileSync(path.join(OUT, "data", "images.json"), "utf8")));

for (const dir of Object.keys(SOURCES)) mkdirSync(path.join(OUT, "img", dir), { recursive: true });
await Promise.all(
  keys.map(async (key) => {
    const [dir, name] = key.split("/");
    const img = sharp(path.join(SOURCES[dir], `${name}.png`));
    const { width, height } = await img.metadata();
    await img
      .clone()
      .webp({ quality: 86, effort: 5 })
      .toFile(path.join(OUT, "img", dir, `${name}.webp`));
    await img
      .clone()
      .extract({ left: 0, top: 0, width, height: Math.min(height, Math.round((width * 10) / 16)) })
      .resize(640)
      .webp({ quality: 78, effort: 5 })
      .toFile(path.join(OUT, "img", dir, `${name}.thumb.webp`));
  }),
);
console.log(`converted ${keys.length} images`);
