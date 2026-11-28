import type { Layout, TextBox } from "../render/types.js";
import { LAYOUT_CLASS, LOOK_CLASS } from "../sds.js";

/** Horizontal tolerance: left edges or centres within 16px count as aligned. */
const X_TOLERANCE = 16;
const Y_TOLERANCE = 24;
/** Shorter texts must match exactly; longer ones may match as a substring either way. */
const MIN_PARTIAL_MATCH = 4;
const MAX_NOTES = 8;

/** How one reference text fared in a run: where it was found, and which checks it passed. */
export interface TextMatch {
  ref: TextBox;
  run: TextBox | null;
  x: boolean;
  y: boolean;
  type: boolean;
}

export interface Fidelity {
  textRecall: number;
  xAligned: number;
  yAligned: number;
  typography: number;
  /** reported, not part of the score */
  layoutVariants: number;
  componentVariants: number;
  images: { ref: number; run: number };
  /** the mean of textRecall, xAligned, yAligned, typography and componentVariants */
  score: number;
  notes: string[];
}

const round3 = (n: number) => +n.toFixed(3);

function findText(a: TextBox, run: TextBox[], used: Set<number>): number {
  const free = (i: number) => !used.has(i);
  const exact = run.findIndex((b, i) => free(i) && b.t === a.t);
  if (exact >= 0 || a.t.length < MIN_PARTIAL_MATCH) return exact;
  return run.findIndex(
    (b, i) =>
      free(i) &&
      (b.t.includes(a.t) || a.t.includes(b.t)) &&
      Math.min(a.t.length, b.t.length) >= MIN_PARTIAL_MATCH,
  );
}

/**
 * Text-anchored geometry: every reference text must appear in the run (each run text is used at
 * most once, first come first served), in the same place, with the same typography.
 */
export function matchTexts(ref: TextBox[], run: TextBox[]): TextMatch[] {
  const used = new Set<number>();
  return ref.map((a) => {
    const j = findText(a, run, used);
    if (j < 0) return { ref: a, run: null, x: false, y: false, type: false };
    used.add(j);
    const b = run[j]!;
    const leftEdges = Math.abs(a.x - b.x);
    const centres = Math.abs(a.x + a.w / 2 - (b.x + b.w / 2));
    return {
      ref: a,
      run: b,
      x: leftEdges <= X_TOLERANCE || centres <= X_TOLERANCE,
      y: Math.abs(a.y - b.y) <= Y_TOLERANCE,
      type: a.fs === b.fs && a.fw === b.fw && a.c === b.c,
    };
  });
}

/** The scorer's notes, in check order per text. Typography notes print size and weight only. */
function notesFor(matches: TextMatch[]): string[] {
  const notes: string[] = [];
  for (const { ref: a, run: b, x, type } of matches) {
    if (!b) {
      notes.push(`missing: ${a.t.slice(0, 40)}`);
      continue;
    }
    if (!x) notes.push(`x off ${Math.round(b.x - a.x)}px: ${a.t.slice(0, 30)}`);
    if (!type) notes.push(`type ${a.fs}/${a.fw}->${b.fs}/${b.fw}: ${a.t.slice(0, 30)}`);
  }
  return notes;
}

/** Precision, recall and F1 of two class lists compared as multisets. */
export function multisetF1(ref: string[], run: string[]) {
  const remaining = new Map<string, number>();
  for (const c of ref) remaining.set(c, (remaining.get(c) ?? 0) + 1);
  let tp = 0;
  for (const c of run) {
    const k = remaining.get(c) ?? 0;
    if (k > 0) {
      tp++;
      remaining.set(c, k - 1);
    }
  }
  const p = run.length ? tp / run.length : 0;
  const r = ref.length ? tp / ref.length : 1;
  return { precision: round3(p), recall: round3(r), f1: round3(p + r ? (2 * p * r) / (p + r) : 0) };
}

const classesMatching = (layout: Layout, pattern: RegExp) =>
  layout.classes.filter((c) => pattern.test(c));

/** What a designer would check, against the human-written page's render. */
export function fidelity(ref: Layout, run: Layout): Fidelity {
  const matches = matchTexts(ref.texts, run.texts);
  const share = (passed: (m: TextMatch) => boolean) =>
    round3(matches.filter(passed).length / Math.max(1, ref.texts.length));
  const f = {
    textRecall: share((m) => m.run !== null),
    xAligned: share((m) => m.x),
    yAligned: share((m) => m.y),
    typography: share((m) => m.type),
    layoutVariants: multisetF1(
      classesMatching(ref, LAYOUT_CLASS),
      classesMatching(run, LAYOUT_CLASS),
    ).f1,
    componentVariants: multisetF1(
      classesMatching(ref, LOOK_CLASS),
      classesMatching(run, LOOK_CLASS),
    ).f1,
    images: { ref: ref.images.length, run: run.images.length },
  };
  const checks = [f.textRecall, f.xAligned, f.yAligned, f.typography, f.componentVariants];
  const score = round3(checks.reduce((a, b) => a + b, 0) / checks.length);
  return { ...f, score, notes: notesFor(matches).slice(0, MAX_NOTES) };
}
