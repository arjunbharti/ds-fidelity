import type { ScoreRecord } from "../score/record.js";

/** 99: a run without an axe result can never pass on accessibility. */
const NO_AXE_RESULT = 99;

/** The fidelity score used everywhere a run is ranked: 0 when the page was never measured. */
export const fidelityScore = (score: ScoreRecord) =>
  (score.fileExists && score.fidelity?.score) || 0;

/**
 * The pass rule, fixed before the matrix finished: the page builds, the code is hygiene-clean,
 * fidelity reaches the threshold, and axe finds no more violations than on the human-written page.
 */
export function passes(score: ScoreRecord, threshold: number): boolean {
  if (!score.fileExists) return false;
  return (
    score.builds &&
    score.hygiene &&
    fidelityScore(score) >= threshold &&
    (score.axeTotal ?? NO_AXE_RESULT) <= score.axeRefTotal
  );
}
