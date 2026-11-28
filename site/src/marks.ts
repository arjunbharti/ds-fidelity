import type { MarkText, Marks } from "./types";

const PAD = 3;
const rect = (cls: string, b: number[]) =>
  `<rect class="${cls}" x="${b[0] - PAD}" y="${b[1] - PAD}" width="${b[2] + PAD * 2}" height="${b[3] + PAD * 2}"/>`;

/** Texts that differ from the design. Every entry with a non-empty `miss` counts. */
export const differing = (marks: Marks | null) =>
  (marks?.texts ?? []).filter((m) => m.miss.length > 0);

/** An overlay over a 1280px-wide screenshot `height` page pixels tall. */
const overlay = (height: number, body: string) =>
  `<svg class="mk" viewBox="0 0 1280 ${height}" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
/** The dashed outline of the selected text where the design has it, sized and moved by placeRef. */
const REF = `<rect class="mk-ref" width="0" height="0"/>`;

/**
 * The overlay on the run: one outline per differing text, at its place in the run. A text that is missing
 * from the run is outlined, dashed, where the design has it. Coordinates are page pixels at 1280px.
 */
export function runOverlay(texts: MarkText[], height: number) {
  const body = texts
    .map((m, i) => {
      const box = m.run ?? m.ref;
      const outline = rect(m.run ? "mk-o" : "mk-o mk-gone", box);
      return `<g class="mk-g" data-i="${i}" style="--i:${Math.min(i, 12)}">${outline}${rect("mk-hit", box)}</g>`;
    })
    .join("");
  return overlay(height, body + REF);
}
/** The overlay on the design: only the dashed outline of the selected text. */
export const designOverlay = (height: number) => overlay(height, REF);

export function placeRef(svg: SVGSVGElement | null, m: MarkText | null) {
  const r = svg?.querySelector<SVGRectElement>(".mk-ref");
  if (!r) return;
  const b = m ? m.ref : [PAD, PAD, -PAD * 2, -PAD * 2];
  r.setAttribute("x", String(b[0] - PAD));
  r.setAttribute("y", String(b[1] - PAD));
  r.setAttribute("width", String(b[2] + PAD * 2));
  r.setAttribute("height", String(b[3] + PAD * 2));
  r.classList.toggle("on", !!m && !!m.run);
}

/** One difference in plain words, for the line under the stage. */
export function describe(m: MarkText) {
  const name = `“${m.t.length > 34 ? m.t.slice(0, 32).trimEnd() + "…" : m.t}”`;
  if (!m.run) return `${name} is missing from the run`;
  const out: string[] = [];
  const dx = Math.round(m.run[0] - m.ref[0]);
  const dy = Math.round(m.run[1] - m.ref[1]);
  const where: string[] = [];
  if (m.miss.includes("x") && dx)
    where.push(`${Math.abs(dx)}px ${dx < 0 ? "left of" : "right of"}`);
  if (m.miss.includes("y") && dy) where.push(`${Math.abs(dy)}px ${dy < 0 ? "above" : "below"}`);
  if (where.length) out.push(`is ${where.join(" and ")} the design`);
  if (m.miss.includes("type") && m.runType) {
    const [rs, rw, rc] = m.refType;
    const [s, w, c] = m.runType;
    if (rs !== s || rw !== w) out.push(`is set in ${s}/${w}, not ${rs}/${rw}`);
    else if (rc !== c) out.push("is in a different text colour");
    else out.push("is set in different type");
  }
  return `${name} ${out.length ? out.join(", and ") : "differs from the design"}`;
}

export interface DiffGroup {
  label: string;
  /** Indexes into the differing texts. */
  texts: number[];
}
/** The one kind a differing text is listed under: missing, then type, then colour, then where it sits. */
function kindOf(m: MarkText) {
  if (!m.run) return "Text missing from the run";
  if (m.miss.includes("type") && m.runType) {
    const [rs, rw, rc] = m.refType;
    const [s, w, c] = m.runType;
    if (rs !== s || rw !== w) return `Type is ${s}/${w}, not ${rs}/${rw}`;
    if (rc !== c) return "Text colour differs";
  }
  const dx = Math.round(m.run[0] - m.ref[0]);
  const dy = Math.round(m.run[1] - m.ref[1]);
  if (m.miss.includes("x") && dx)
    return `Text shifted ${Math.abs(dx)}px ${dx < 0 ? "left" : "right"}`;
  if (m.miss.includes("y") && dy) return `Text shifted ${Math.abs(dy)}px ${dy < 0 ? "up" : "down"}`;
  return "Other differences";
}
/**
 * Groups the differing texts for the list in the rail, largest group first. Each text is in exactly one
 * group, so the counts add up to the number of outlines. Past `max` rows the rest share one last row.
 */
export function groupDiffs(texts: MarkText[], max = 5): DiffGroup[] {
  const by = new Map<string, number[]>();
  texts.forEach((m, i) => {
    const k = kindOf(m);
    by.set(k, [...(by.get(k) ?? []), i]);
  });
  const all = [...by]
    .map(([label, list]) => ({ label, texts: list }))
    .sort((a, b) => b.texts.length - a.texts.length);
  if (all.length <= max + 1) return all;
  const rest = all
    .slice(max)
    .flatMap((g) => g.texts)
    .sort((a, b) => a - b);
  return [...all.slice(0, max), { label: "Other differences", texts: rest }];
}
