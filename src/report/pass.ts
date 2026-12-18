import type { ScoreRecord } from "../score/record.js";

/** 99: a run without an axe result can never pass on accessibility. */
const NO_AXE_RESULT = 99;

/** The fidelity score used everywhere a run is ranked: 0 when the page was never measured. */
export const fidelityScore = (score: ScoreRecord) =>
  (score.fileExists && score.fidelity?.score) || 0;

/**
 * The pass rule: the page builds, the code is hygiene-clean, fidelity reaches the threshold, and
 * axe finds no more violations than on the human-written page. Its four parts and the threshold
 * were set before the matrix finished; which local helpers count as clean changed afterwards
 * (see docs/phase2-results.md). `fidelity` replaces the run's own, e.g. one measured at another
 * viewport width.
 */
export function passes(
  score: ScoreRecord,
  threshold: number,
  fidelity: number = fidelityScore(score),
): boolean {
  if (!score.fileExists) return false;
  return (
    score.builds &&
    score.hygiene &&
    fidelity >= threshold &&
    (score.axeTotal ?? NO_AXE_RESULT) <= score.axeRefTotal
  );
}
