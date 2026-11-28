import { facts, runs, images } from "virtual:data";
import type { Marks, Model, Run, Setup } from "./types";

export { facts, runs, images };

/** The date of the build that is published, set by vite.config.ts. */
export const PUBLISHED: string = __PUBLISHED__;
export const MODELS = Object.keys(facts.models) as Model[];
export const SETUPS: Setup[] = facts.setups;
export const TASKS: string[] = facts.tasks;
export const setupLabel = (s: Setup) => facts.setupLabels[s];
export const modelLabel = (m: Model) => facts.models[m].replace(/^Claude\s+/, "");
/** "FAQs" stays, "ProductDetails" becomes "Product details". */
export const taskLabel = (t: string) => {
  const words = t.replace(/([a-z])([A-Z])/g, "$1 $2");
  return /^[A-Z]{2}/.test(words) ? words : words[0] + words.slice(1).toLowerCase();
};
/** The fidelity threshold, quoted from the pass rule in facts.json. */
const thresholdText = /(\d\.\d+)/.exec(facts.passRule[2])?.[1] ?? "0.90";
export const THRESHOLD = Number(thresholdText);
export const THRESHOLD_TEXT = thresholdText;

export const byId = new Map(runs.map((r) => [r.id, r]));
const order = (r: Run) =>
  TASKS.indexOf(r.task) * 1000 +
  SETUPS.indexOf(r.setup) * 100 +
  MODELS.indexOf(r.model) * 10 +
  r.rep;
/** Canonical order: page, setup, model, run. */
export const sorted: Run[] = [...runs].sort((a, b) => order(a) - order(b));
export const where = (f: Partial<Pick<Run, "task" | "setup" | "model">>) =>
  sorted.filter(
    (r) =>
      (!f.task || r.task === f.task) &&
      (!f.setup || r.setup === f.setup) &&
      (!f.model || r.model === f.model),
  );
export const passes = (rs: Run[]) => rs.filter((r) => r.pass).length;
export const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN;
};

/** Why a run ended as it did. Each failed run is counted once, in this order. */
export type State = "pass" | "build" | "look" | "code" | "a11y";
export const stateOf = (r: Run): State =>
  r.pass
    ? "pass"
    : !r.builds
      ? "build"
      : (r.fidelity.score ?? 0) < THRESHOLD
        ? "look"
        : !r.clean
          ? "code"
          : "a11y";
export const count = (rs: Run[], s: State) => rs.filter((r) => stateOf(r) === s).length;
/** The one reason word under a failed thumbnail. */
export const REASON: Record<State, string> = {
  pass: "",
  build: "build",
  look: "layout",
  code: "code rules",
  a11y: "accessibility",
};
const CELL: Record<State, string> = { pass: "p", build: "f", look: "m", code: "k", a11y: "f" };
/** One cell in the chart encoding. `plain` collapses every failure to the plain failed cell. */
export const cell = (s: State, attrs = "", plain = false) =>
  `<i class="c ${plain && s !== "pass" ? "f" : CELL[s]}"${attrs}></i>`;

export const esc = (s: unknown) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
/** Escapes, then turns `backticks` into <code>. */
export const rich = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel)!;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(sel),
];

export const runName = (r: Run) =>
  `${taskLabel(r.task)}, ${setupLabel(r.setup)}, ${modelLabel(r.model)}, run ${r.rep}`;
/** p-values as the write-up prints them, without scientific notation. */
export const pv = (p: number) =>
  p === 1 ? "1.0" : p >= 0.001 ? String(p) : p.toFixed(5).replace(/0+$/, "");
export const usd = (n: number) => `$${n.toFixed(2)}`;
/** Fidelity to three places, trimmed to two when the third is zero (0.563, 0.90, 1.00). */
export const fid = (n: number | null) =>
  n == null ? "n/a" : n.toFixed(3).replace(/(\.\d\d)0$/, "$1");
export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** A failure reason as shown. The fidelity score is printed to three places here, as it is everywhere else. */
export const issueHtml = (r: Run, i: Run["issues"][number]) =>
  i.kind === "look" ? `Fidelity ${fid(r.fidelity.score)}, needs ${THRESHOLD_TEXT}` : rich(i.text);

export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

export const size = (key: string): [number, number] => images[key] ?? [1280, 800];

/** A 640×400 screenshot thumbnail, loaded lazily. `path` is the image path without its extension. */
export const thumbImg = (path: string) =>
  `<img src="${path}.thumb.webp" width="640" height="400" alt="" loading="lazy" decoding="async">`;

/** The gallery thumbnail: a link to the run, its screenshot, and one cell (plus a reason word if it failed). */
export function thumb(r: Run) {
  const s = stateOf(r);
  const label = `${esc(runName(r))}: ${r.pass ? "passed" : `failed, ${REASON[s]}`}`;
  const status = `<span class="t-s">${cell(s)}${r.pass ? "" : `<span>${REASON[s]}</span>`}</span>`;
  return (
    `<a class="t" href="#/run/${esc(r.id)}" data-run="${esc(r.id)}" aria-label="${label}">` +
    `${thumbImg(esc(r.img))}${status}</a>`
  );
}

const markCache = new Map<string, Promise<Marks | null>>();
/** Differences are loaded per run, on demand, and cached. */
export const loadMarks = (id: string) => {
  let p = markCache.get(id);
  if (!p) {
    p = fetch(`data/marks/${id}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Marks>) : null))
      .catch(() => null);
    markCache.set(id, p);
  }
  return p;
};

/**
 * One tab stop for a grid of thumbnails. Arrow keys move by thumbnail and by row, Home and End go to the row
 * ends, Space activates. Thumbnails with the class "dim" are skipped.
 */
export function rovingGrid(root: HTMLElement, rowSel: string) {
  const live = (el: HTMLElement) => !el.classList.contains("dim");
  const rows = () => $$(rowSel, root).map((r) => $$(".t", r));
  const setCurrent = (el: HTMLElement) => {
    for (const e of $$('.t[tabindex="0"]', root)) e.tabIndex = -1;
    el.tabIndex = 0;
  };
  const reset = (keep?: string) => {
    const all = $$(".t", root);
    for (const e of all) e.tabIndex = -1;
    const next = all.find((e) => e.dataset.run === keep && live(e)) ?? all.find(live);
    if (next) next.tabIndex = 0;
  };
  root.addEventListener("focusin", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>(".t");
    if (t && live(t)) setCurrent(t);
  });
  root.addEventListener("keydown", (e) => {
    const cur = (e.target as HTMLElement).closest<HTMLElement>(".t");
    if (!cur || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === " ") {
      e.preventDefault();
      return cur.click();
    }
    const grid = rows();
    const ri = grid.findIndex((r) => r.includes(cur));
    if (ri < 0) return;
    const row = grid[ri];
    const ci = row.indexOf(cur);
    let next: HTMLElement | undefined;
    if (e.key === "ArrowRight") next = row.slice(ci + 1).find(live);
    else if (e.key === "ArrowLeft") next = row.slice(0, ci).reverse().find(live);
    else if (e.key === "Home") next = row.find(live);
    else if (e.key === "End") next = [...row].reverse().find(live);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const d = e.key === "ArrowDown" ? 1 : -1;
      for (let r = ri + d; r >= 0 && r < grid.length && !next; r += d) {
        const options = grid[r].map((el, i) => ({ el, i })).filter((o) => live(o.el));
        options.sort((a, b) => Math.abs(a.i - ci) - Math.abs(b.i - ci));
        next = options[0]?.el;
      }
    } else return;
    e.preventDefault();
    if (next) {
      setCurrent(next);
      next.focus();
    }
  });
  reset();
  return { reset };
}

const PATHS = {
  prev: "M10 3L5 8l5 5",
  next: "M6 3l5 5-5 5",
  close: "M3.5 3.5l9 9M12.5 3.5l-9 9",
};
/** The three control icons, drawn (the Latin font subset has no arrows). */
export const icon = (name: keyof typeof PATHS) =>
  `<svg class="ic" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;

/** An on/off switch drawn as a track and knob. It starts off; `attrs` adds attributes such as " disabled". */
export const switchButton = (id: string, label: string, attrs = "") =>
  `<button class="sw" id="${id}" type="button" role="switch" aria-checked="false"${attrs}>` +
  `<span class="sw-t" aria-hidden="true"><span class="sw-k"></span></span><span>${label}</span></button>`;
