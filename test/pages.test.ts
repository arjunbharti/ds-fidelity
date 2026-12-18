import { describe, expect, it } from "vitest";
import type { ScoredRun } from "../src/report/load.js";
import { pagesMarkdown } from "../src/report/markdown.js";
import { comparePages } from "../src/report/pages.js";
import { signTest } from "../src/stats/sign-test.js";
import { loadConfig } from "../src/study/config.js";
import { DEFAULT_CONFIG, studyPaths } from "../src/study/paths.js";

const config = loadConfig(studyPaths(DEFAULT_CONFIG).configFile);

/** Passes out of 5 per page, in the order of the published by-task table. */
const PUBLISHED: Record<string, Record<string, number[]>> = {
  //                  bare rules render sbmcp
  sonnet: {
    FAQs: [0, 0, 0, 0],
    ProductDetails: [1, 0, 5, 0],
    PricingGrid: [4, 1, 5, 1],
    WelcomeHero: [1, 5, 5, 5],
    PanelSections: [0, 0, 2, 0],
    ProductGrid: [1, 3, 4, 0],
  },
  opus: {
    FAQs: [0, 1, 0, 1],
    ProductDetails: [2, 5, 5, 4],
    PricingGrid: [2, 1, 5, 1],
    WelcomeHero: [5, 5, 5, 5],
    PanelSections: [2, 1, 5, 0],
    ProductGrid: [0, 2, 5, 3],
  },
};
const SETUPS = ["bare", "rules", "render", "sbmcp"];

/** 240 runs with the published pass counts; only the fields the page analysis reads. */
function publishedRuns(): ScoredRun[] {
  const runs: ScoredRun[] = [];
  for (const [model, pages] of Object.entries(PUBLISHED)) {
    for (const [page, counts] of Object.entries(pages)) {
      counts.forEach((passes, i) => {
        for (let rep = 1; rep <= 5; rep++) {
          const key = { page, setup: SETUPS[i]!, model, rep };
          runs.push({ key, pass: rep <= passes } as ScoredRun);
        }
      });
    }
  }
  return runs;
}

describe("signTest", () => {
  it("gives exact two-sided binomial tail probabilities", () => {
    expect(signTest(7, 1)).toBeCloseTo(0.0703125, 12);
    expect(signTest(1, 7)).toBeCloseTo(0.0703125, 12);
    expect(signTest(4, 1)).toBeCloseTo(0.375, 12);
    expect(signTest(6, 0)).toBeCloseTo(0.03125, 12);
    expect(signTest(10, 0)).toBeCloseTo(0.001953125, 12);
  });

  it("is 1 for an even split or no untied units", () => {
    expect(signTest(4, 4)).toBe(1);
    expect(signTest(5, 4)).toBe(1);
    expect(signTest(0, 0)).toBe(1);
  });
});

describe("comparePages", () => {
  const analysis = comparePages(config, publishedRuns());
  const byId = (id: string) => analysis.comparisons.find((c) => c.id === id)!;

  it("counts the groups whose runs all agreed", () => {
    expect(analysis.groups).toBe(48);
    expect(analysis.unanimous).toBe(28);
  });

  it("gives the v1.1 page-level numbers for self-check vs rules", () => {
    const c = byId("selfCheckVsRules");
    expect(c.cells).toMatchObject({ better: 7, worse: 1, tied: 4 });
    expect(c.cells.p).toBeCloseTo(0.0703125, 12);
    expect(c.pages).toMatchObject({ better: 4, worse: 1, tied: 1 });
    expect(c.pages.p).toBeCloseTo(0.375, 12);
  });

  it("finds no consistent page-level effect for rules or the Storybook MCP", () => {
    expect(byId("rulesVsBare").cells).toMatchObject({ better: 5, worse: 4, tied: 3, p: 1 });
    expect(byId("storybookVsRules").cells).toMatchObject({ better: 1, worse: 3, tied: 8 });
  });

  it("pools pages over models and states the smallest possible p", () => {
    const faqs = analysis.passes.find((p) => p.page === "FAQs")!;
    expect(faqs.bySetup.map((s) => `${s.passes}/${s.n}`)).toEqual(["0/10", "1/10", "0/10", "1/10"]);
    expect(analysis.smallestPageP).toBeCloseTo(0.03125, 12);
  });

  it("prints the section with one row per comparison and page", () => {
    const md = pagesMarkdown(config, analysis);
    expect(md).toContain("in 28 of 48 page × model × setup groups");
    expect(md).toContain("| render vs rules | 7 / 1 / 4 | 0.070 | 4 / 1 / 1 | 0.38 |");
    expect(md).toContain("| PricingGrid | 6/10 | 2/10 | 10/10 | 2/10 |");
  });
});
