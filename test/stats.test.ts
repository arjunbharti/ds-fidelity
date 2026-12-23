import { describe, expect, it } from "vitest";
import { formatFixed, formatFloat, roundHalfEven } from "../src/report/python-format.js";
import { formatStat, medianStat } from "../src/report/summary.js";
import { rateDifference } from "../src/stats/difference.js";
import { fisherExact } from "../src/stats/fisher.js";
import { median, medianOf } from "../src/stats/median.js";

describe("fisherExact", () => {
  it("matches the textbook lady-tasting-tea table", () => {
    expect(fisherExact(3, 4, 1, 4)).toBeCloseTo(0.4857142857, 9);
  });

  it("gives the study's pooled self-check vs rules p-value", () => {
    const p = fisherExact(46, 60, 24, 60);
    expect(p).toBeCloseTo(8.377002164391666e-5, 15);
    expect(roundHalfEven(p, 4)).toBe(0.0001);
  });

  it("gives the per-model p-values published in the write-up", () => {
    // passes a of n1 vs b of n2, the published p, and the places it was published with
    const published: [number, number, number, number, number, number][] = [
      [21, 30, 9, 30, 0.004, 3], // self-check vs rules, Sonnet
      [25, 30, 15, 30, 0.013, 3], // self-check vs rules, Opus
      [9, 30, 7, 30, 0.77, 2], // rules vs no rules, Sonnet
      [15, 30, 11, 30, 0.43, 2], // rules vs no rules, Opus
      [6, 30, 9, 30, 0.55, 2], // Storybook MCP vs rules, Sonnet
      [14, 30, 15, 30, 1.0, 2], // Storybook MCP vs rules, Opus
      [15, 30, 29, 30, 0.00006, 5], // Sonnet hygiene-clean runs, no rules vs rules
    ];
    for (const [a, n1, b, n2, reported, places] of published) {
      expect(roundHalfEven(fisherExact(a, n1, b, n2), places)).toBe(reported);
    }
  });

  it("is symmetric and 1 for identical proportions", () => {
    expect(fisherExact(9, 30, 21, 30)).toBeCloseTo(fisherExact(21, 30, 9, 30), 12);
    expect(fisherExact(10, 20, 10, 20)).toBeCloseTo(1, 12);
  });
});

describe("rateDifference", () => {
  it("matches Newcombe's (1998) hybrid score intervals", () => {
    // a of n1 vs b of n2, and the interval in Newcombe's Table II, method 10
    const published: [number, number, number, number, number, number][] = [
      [56, 70, 48, 80, 0.0524, 0.3339],
      [9, 10, 3, 10, 0.1705, 0.809],
      [6, 7, 2, 7, 0.0582, 0.8062],
      [5, 56, 0, 29, -0.0381, 0.1926],
      [0, 10, 0, 20, -0.1611, 0.2775],
      [10, 10, 0, 20, 0.6791, 1],
    ];
    for (const [a, n1, b, n2, low, high] of published) {
      const d = rateDifference(a, n1, b, n2);
      expect(d.difference).toBeCloseTo(a / n1 - b / n2, 12);
      expect(d.low).toBeCloseTo(low, 4);
      expect(d.high).toBeCloseTo(high, 4);
    }
  });

  it("puts the study's pooled self-check gain at +37 points, +19 to +51", () => {
    const d = rateDifference(46, 60, 24, 60);
    expect([d.difference, d.low, d.high].map((x) => Math.round(100 * x))).toEqual([37, 19, 51]);
  });
});

describe("median", () => {
  it("takes the middle value, or the mean of the two middle values", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(medianOf([0.85, 0.852])).toEqual({ value: 0.851, midpoint: true });
    expect(medianOf([])).toBeNull();
  });

  it("prints like the published tables: midpoints and fractions with a decimal point", () => {
    expect(formatStat(medianStat([1, 1, 0.8]))).toBe("1");
    expect(formatStat(medianStat([28, 28]))).toBe("28.0");
    expect(formatStat(medianStat([0.2361984, 0.2352, 0.24]))).toBe("0.236");
    expect(formatStat(medianStat([null, undefined]))).toBe("None");
  });
});

describe("Python-compatible formatting", () => {
  it("rounds exact binary ties to even and everything else to nearest", () => {
    expect(formatFixed(0.125, 2)).toBe("0.12");
    expect(formatFixed(0.375, 2)).toBe("0.38");
    expect(formatFixed(0.875, 2)).toBe("0.88");
    expect(formatFixed(-0.125, 2)).toBe("-0.12");
    // 2.675 is stored as 2.67499999..., so it is not a tie
    expect(formatFixed(2.675, 2)).toBe("2.67");
    expect(formatFixed(72.0249, 2)).toBe("72.02");
    expect(roundHalfEven(0.0625, 3)).toBe(0.062);
  });

  it("prints floats the way Python's repr does", () => {
    expect(formatFloat(28)).toBe("28.0");
    expect(formatFloat(0.879)).toBe("0.879");
    expect(formatFloat(0.00006)).toBe("6e-05");
    expect(formatFloat(0.9)).toBe("0.9");
  });
});
