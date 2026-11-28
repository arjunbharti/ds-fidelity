import { existsSync, readFileSync } from "node:fs";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export interface PixelDiff {
  mismatchPct: number;
  heightRef: number;
  heightRun: number;
}

/** White-padded to the larger of the two sizes, so a taller or shorter page counts as mismatch. */
function padTo(image: PNG, width: number, height: number): PNG {
  const out = new PNG({ width, height });
  out.data.fill(255);
  PNG.bitblt(image, out, 0, 0, image.width, image.height, 0, 0);
  return out;
}

/** Reported next to fidelity, not scored: it over-weights small shifts and misses wrong variants. */
export function pixelDiff(refPng: string, runPng: string): PixelDiff | null {
  if (!existsSync(refPng) || !existsSync(runPng)) return null;
  const a = PNG.sync.read(readFileSync(refPng));
  const b = PNG.sync.read(readFileSync(runPng));
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const diff = new PNG({ width, height });
  const mismatched = pixelmatch(
    padTo(a, width, height).data,
    padTo(b, width, height).data,
    diff.data,
    width,
    height,
    { threshold: 0.1 },
  );
  return {
    mismatchPct: +((100 * mismatched) / (width * height)).toFixed(2),
    heightRef: a.height,
    heightRun: b.height,
  };
}
