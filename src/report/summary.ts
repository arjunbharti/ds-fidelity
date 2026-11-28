import { medianOf } from "../stats/median.js";
import { formatFixed, formatFloat, roundHalfEven } from "./python-format.js";
import type { ScoredRun } from "./load.js";

/** A median rounded to 3 places; `float` says whether Python printed it with a decimal point. */
export interface Stat {
  value: number;
  float: boolean;
}

/** One cell of the pooled table: a group of runs (one model and setup, or one page too). */
export interface Cell {
  n: number;
  pass: number;
  hygiene: number;
  fidelityMedian: Stat | null;
  fidelityRange: string;
  xAlignedMedian: Stat | null;
  variantsMedian: Stat | null;
  pixelDiffMedian: Stat | null;
  /** runs with more axe violations than the human-written page */
  axeWorse: number;
  costMedian: Stat | null;
  secondsMedian: Stat | null;
  selfChecksMedian: Stat | null;
  selfChecksZero: number;
  pngReadsMedian: Stat | null;
  mcpCallsMedian: Stat | null;
  agentErrors: number;
}

export function medianStat(values: readonly (number | null | undefined)[]): Stat | null {
  const m = medianOf(values.filter((v): v is number => v !== null && v !== undefined));
  if (!m) return null;
  // a midpoint is always a float in Python; a middle value is one unless it is a whole number
  return { value: roundHalfEven(m.value, 3), float: m.midpoint || !Number.isInteger(m.value) };
}

export const formatStat = (s: Stat | null) =>
  s === null ? "None" : s.float ? formatFloat(s.value) : String(s.value);

function range(values: number[]) {
  if (!values.length) return "–";
  return `${formatFixed(Math.min(...values), 2)}–${formatFixed(Math.max(...values), 2)}`;
}

const count = (runs: ScoredRun[], test: (r: ScoredRun) => boolean) => runs.filter(test).length;

/** A run that never wrote its page scores 0 on every fidelity check. */
const check = (r: ScoredRun, name: "xAligned" | "componentVariants") =>
  r.score.fileExists ? r.score.fidelity?.[name] : 0;

export function summarizeCell(runs: ScoredRun[]): Cell {
  const streams = runs.flatMap((r) => (r.stream ? [r.stream] : []));
  const fidelities = runs.map((r) => r.fidelity);
  const full = runs.flatMap((r) => (r.score.fileExists ? [r.score] : []));
  return {
    n: runs.length,
    pass: count(runs, (r) => r.pass),
    hygiene: count(runs, (r) => r.hygiene),
    fidelityMedian: medianStat(fidelities),
    fidelityRange: range(fidelities),
    xAlignedMedian: medianStat(runs.map((r) => check(r, "xAligned"))),
    variantsMedian: medianStat(runs.map((r) => check(r, "componentVariants"))),
    pixelDiffMedian: medianStat(full.map((s) => s.visual?.mismatchPct)),
    axeWorse: count(
      runs,
      (r) => r.score.fileExists && (r.score.axeTotal ?? 0) > r.score.axeRefTotal,
    ),
    costMedian: medianStat(runs.map((r) => r.score.costUsd)),
    secondsMedian: medianStat(runs.map((r) => r.score.seconds)),
    selfChecksMedian: medianStat(streams.map((s) => s.previewOk)),
    selfChecksZero: streams.filter((s) => s.previewOk === 0).length,
    pngReadsMedian: medianStat(streams.map((s) => s.pngReads)),
    mcpCallsMedian: medianStat(streams.map((s) => s.mcpOk)),
    agentErrors: count(runs, (r) => !!r.score.agentError),
  };
}

const value = (s: Stat | null) => (s === null ? null : s.value);

/** summary.json: the published data format, one entry per "model/setup". */
export function cellJson(c: Cell) {
  return {
    n: c.n,
    pass: c.pass,
    hygiene: c.hygiene,
    fid_med: value(c.fidelityMedian),
    fid_rng: c.fidelityRange,
    x_med: value(c.xAlignedMedian),
    var_med: value(c.variantsMedian),
    vis_med: value(c.pixelDiffMedian),
    axe_over: c.axeWorse,
    cost_med: value(c.costMedian),
    sec_med: value(c.secondsMedian),
    previews_med: value(c.selfChecksMedian),
    previews_zero: c.selfChecksZero,
    pngreads_med: value(c.pngReadsMedian),
    mcp_med: value(c.mcpCallsMedian),
    errors: c.agentErrors,
  };
}
