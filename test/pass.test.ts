import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fidelityScore, passes } from "../src/report/pass.js";
import { readScore, type FullScore, type ScoreRecord } from "../src/score/record.js";

const THRESHOLD = 0.9;

/** A real passing run (FAQs-rules-opus-3), varied one field at a time. */
const passing = readScore("test/fixtures/scores/FAQs-rules-opus-3.score.json") as FullScore;

const withScore = (score: number): FullScore => ({
  ...passing,
  fidelity: { ...passing.fidelity!, score },
});

describe("pass rule", () => {
  it("passes a run that builds, is clean, matches and adds no axe violations", () => {
    expect(passing).toMatchObject({ builds: true, hygiene: true, axeTotal: 0, axeRefTotal: 0 });
    expect(passing.fidelity?.score).toBe(1);
    expect(passes(passing, THRESHOLD)).toBe(true);
  });

  it("needs fidelity of at least the threshold", () => {
    expect(passes(withScore(0.9), THRESHOLD)).toBe(true);
    expect(passes(withScore(0.899), THRESHOLD)).toBe(false);
  });

  it("fails on a build failure or unclean code, however good it looks", () => {
    expect(passes({ ...passing, builds: false }, THRESHOLD)).toBe(false);
    expect(passes({ ...passing, hygiene: false }, THRESHOLD)).toBe(false);
  });

  it("allows as many axe violations as the human-written page, not more, and none unmeasured", () => {
    expect(passes({ ...passing, axeTotal: 2, axeRefTotal: 2 }, THRESHOLD)).toBe(true);
    expect(passes({ ...passing, axeTotal: 3, axeRefTotal: 2 }, THRESHOLD)).toBe(false);
    expect(passes({ ...passing, axeTotal: null }, THRESHOLD)).toBe(false);
  });

  it("fails a run that never wrote its page or was never measured", () => {
    const missing: ScoreRecord = { ...passing, fileExists: false } as ScoreRecord;
    expect(passes(missing, THRESHOLD)).toBe(false);
    expect(fidelityScore(missing)).toBe(0);
    expect(passes({ ...passing, fidelity: null }, THRESHOLD)).toBe(false);
  });

  it("agrees with the study's threshold", () => {
    const config = JSON.parse(readFileSync("study/sds/config.json", "utf8")) as {
      passThreshold: number;
    };
    expect(config.passThreshold).toBe(THRESHOLD);
  });
});
