import type { Layout, TextBox } from "../render/types.js";
import { matchTexts } from "../score/fidelity.js";

type Box = [x: number, y: number, w: number, h: number];
type Check = "missing" | "x" | "y" | "type";

export interface MarkedText {
  t: string;
  ref: Box;
  run: Box | null;
  miss: Check[];
  refType?: [string, string, string];
  runType?: [string, string, string];
}

export interface RunMarks {
  texts: MarkedText[];
  docHeight: number | null;
  refTexts: number;
}

const box = (t: TextBox): Box => [t.x, t.y, t.w, t.h];
const type = (t: TextBox): [string, string, string] => [t.fs, t.fw, t.c];
// code points, so a cut never splits a character in two
const first80 = (s: string) => Array.from(s).slice(0, 80).join("");

/** Passed checks per kind, for comparing with the run's stored fidelity sub-scores. */
export interface CheckCounts {
  text: number;
  x: number;
  y: number;
  type: number;
}

/**
 * Where each reference text that missed a check sits in the design and in the run (page pixels at
 * 1280px wide), so the site can outline the differences on both screenshots.
 */
export function runMarks(
  ref: Layout,
  run: Layout | undefined,
): { marks: RunMarks; counts: CheckCounts } {
  const counts: CheckCounts = { text: 0, x: 0, y: 0, type: 0 };
  if (!run) return { marks: { texts: [], docHeight: null, refTexts: ref.texts.length }, counts };
  const texts: MarkedText[] = [];
  for (const m of matchTexts(ref.texts, run.texts)) {
    if (!m.run) {
      texts.push({ t: first80(m.ref.t), ref: box(m.ref), run: null, miss: ["missing"] });
      continue;
    }
    counts.text++;
    const miss: Check[] = [];
    for (const check of ["x", "y", "type"] as const) {
      if (m[check]) counts[check]++;
      else miss.push(check);
    }
    if (miss.length) {
      texts.push({
        t: first80(m.ref.t),
        ref: box(m.ref),
        run: box(m.run),
        miss,
        refType: type(m.ref),
        runType: type(m.run),
      });
    }
  }
  return { marks: { texts, docHeight: run.docHeight, refTexts: ref.texts.length }, counts };
}
