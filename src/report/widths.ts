import { existsSync } from "node:fs";
import { asArray, asNumber, asObject, readJson } from "../json.js";
import type { WidthLayouts } from "../render/types.js";
import { fidelity } from "../score/fidelity.js";
import type { StudyConfig } from "../study/config.js";
import { compareSetups, type ComparisonResult } from "./comparisons.js";
import type { ScoredRun } from "./load.js";
import { passes } from "./pass.js";

/** The width the agent saw the design and its own page at, and the stored scores were taken at. */
export const STUDY_WIDTH = 1280;

/** results/widths.json: each run's fidelity at each measured width. */
export interface WidthsFile {
  /** every width measured, the study's own included */
  widths: number[];
  /** run ID → width → fidelity score; null when the page was never written or not measured */
  runs: Record<string, Record<string, number | null>>;
}

export function readWidthsFile(file: string): WidthsFile | null {
  if (!existsSync(file)) return null;
  const o = asObject(readJson(file), file);
  const widths = asArray(o.widths, `${file}: widths`, asNumber);
  const runs = asObject(o.runs, `${file}: runs`);
  return {
    widths,
    runs: Object.fromEntries(
      Object.entries(runs).map(([id, byWidth]) => {
        const at = `${file}: runs.${id}`;
        const scores = Object.entries(asObject(byWidth, at)).map(([w, s]) => [
          w,
          s === null ? null : asNumber(s, `${at}.${w}`),
        ]);
        return [id, Object.fromEntries(scores)];
      }),
    ),
  };
}

/**
 * Scores every measured run against the human-written page measured at the same width. A run
 * whose page was never written, or failed to build, has no layouts and scores null everywhere.
 */
export function scoreWidths(
  widths: number[],
  reference: Record<string, WidthLayouts>,
  runs: { id: string; page: string; layouts: WidthLayouts | null }[],
): WidthsFile {
  const scored = runs.map(({ id, page, layouts }) => {
    const byWidth = widths.map((w) => {
      const ref = reference[page]?.layouts[w];
      const run = layouts?.layouts[w];
      return [String(w), ref && run ? fidelity(ref, run).score : null] as const;
    });
    return [id, Object.fromEntries(byWidth)] as const;
  });
  return { widths, runs: Object.fromEntries(scored) };
}

export interface WidthCheck {
  /** runs whose page was written and measured at the study's width */
  compared: number;
  /** of those, how many got exactly their stored fidelity back */
  matches: number;
  /** runs that wrote their page but could not be measured at some width */
  unmeasured: number;
}

export interface WidthsAnalysis {
  check: WidthCheck;
  /** the planned comparisons at each width other than the study's */
  byWidth: { width: number; comparisons: ComparisonResult[] }[];
}

/**
 * The planned comparisons again at each other width: the same pass rule, with the fidelity
 * measured at that width. Only runs in the widths file take part. Builds, hygiene and axe come
 * from the run's score at the study's width.
 */
export function compareAtWidths(
  config: StudyConfig,
  runs: ScoredRun[],
  file: WidthsFile,
): WidthsAnalysis {
  const measured = runs.filter((r) => file.runs[r.id]);
  const fidelityAt = (r: ScoredRun, width: number) => file.runs[r.id]?.[String(width)] ?? null;

  const check: WidthCheck = { compared: 0, matches: 0, unmeasured: 0 };
  for (const r of measured) {
    if (!r.score.fileExists) continue;
    if (file.widths.some((w) => fidelityAt(r, w) === null)) check.unmeasured++;
    const atStudyWidth = fidelityAt(r, STUDY_WIDTH);
    if (atStudyWidth === null) continue;
    check.compared++;
    if (Math.abs(atStudyWidth - r.fidelity) < 1e-9) check.matches++;
  }

  const byWidth = file.widths
    .filter((w) => w !== STUDY_WIDTH)
    .map((width) => {
      const atWidth = measured.map((r) => ({
        ...r,
        pass: passes(r.score, config.passThreshold, fidelityAt(r, width) ?? 0),
      }));
      return { width, comparisons: compareSetups(config, atWidth) };
    });
  return { check, byWidth };
}
