import { signTest } from "../stats/sign-test.js";
import type { StudyConfig } from "../study/config.js";
import type { ScoredRun } from "./load.js";

/** How often one setup beat its baseline, unit by unit, and the sign test over those units. */
export interface Tally {
  better: number;
  worse: number;
  tied: number;
  p: number;
}

export interface PageComparison {
  id: string;
  setup: string;
  baseline: string;
  /** each page × model cell counted once */
  cells: Tally;
  /** each page counted once, its runs pooled over models */
  pages: Tally;
}

export interface PageAnalysis {
  pageCount: number;
  /** page × model × setup groups with runs, and how many of them all passed or all failed */
  groups: number;
  unanimous: number;
  /** passes per page and setup, pooled over models */
  passes: { page: string; bySetup: { passes: number; n: number }[] }[];
  comparisons: PageComparison[];
  /** the smallest p a sign test over this many pages can give */
  smallestPageP: number;
}

function tallyOf(pairs: { a: number; n1: number; b: number; n2: number }[]): Tally {
  let better = 0;
  let worse = 0;
  let tied = 0;
  for (const { a, n1, b, n2 } of pairs) {
    if (!n1 || !n2) continue;
    // compared as rates, so groups of different sizes still compare fairly
    const difference = a * n2 - b * n1;
    if (difference > 0) better++;
    else if (difference < 0) worse++;
    else tied++;
  }
  return { better, worse, tied, p: signTest(better, worse) };
}

/**
 * The planned comparisons again, with pages rather than runs as the unit. Runs of one page tend
 * to agree with each other, so Fisher's test over runs speaks for these pages; how consistently
 * an effect held from page to page is what says whether it would hold on other pages.
 */
export function comparePages(config: StudyConfig, runs: ScoredRun[]): PageAnalysis {
  const group = (page: string, setup: string, model?: string) => {
    const rs = runs.filter(
      (r) => r.key.page === page && r.key.setup === setup && (!model || r.key.model === model),
    );
    return { passes: rs.filter((r) => r.pass).length, n: rs.length };
  };

  let groups = 0;
  let unanimous = 0;
  for (const page of config.pages) {
    for (const { id: model } of config.models) {
      for (const { id: setup } of config.setups) {
        const { passes, n } = group(page, setup, model);
        if (!n) continue;
        groups++;
        if (passes === 0 || passes === n) unanimous++;
      }
    }
  }

  const comparisons = config.comparisons.map(({ id, setup, baseline }) => {
    const pair = (page: string, model?: string) => {
      const a = group(page, setup, model);
      const b = group(page, baseline, model);
      return { a: a.passes, n1: a.n, b: b.passes, n2: b.n };
    };
    const cells = config.pages.flatMap((page) => config.models.map((m) => pair(page, m.id)));
    return {
      id,
      setup,
      baseline,
      cells: tallyOf(cells),
      pages: tallyOf(config.pages.map((page) => pair(page))),
    };
  });

  return {
    pageCount: config.pages.length,
    groups,
    unanimous,
    passes: config.pages.map((page) => ({
      page,
      bySetup: config.setups.map((s) => group(page, s.id)),
    })),
    comparisons,
    smallestPageP: signTest(config.pages.length, 0),
  };
}
