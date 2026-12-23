import type { StudyConfig } from "../study/config.js";
import type { ComparisonResult } from "./comparisons.js";
import type { ScoredRun } from "./load.js";
import { rateDifference } from "../stats/difference.js";
import type { PageAnalysis, Tally } from "./pages.js";
import { STUDY_WIDTH, type WidthsAnalysis } from "./widths.js";
import { formatFixed, formatFloat } from "./python-format.js";
import { formatStat, medianStat, summarizeCell, type Cell } from "./summary.js";

const row = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
const divider = (columns: number) => `|${"---|".repeat(columns)}`;

const POOLED_COLUMNS = [
  "Model",
  "Setup",
  "n",
  "Pass",
  "Hygiene-clean",
  "Fidelity median (range)",
  "x-aligned med",
  "Variant F1 med",
  "Pixel diff med %",
  "axe worse than ref",
  "Median cost $",
  "Median s",
  "Self-check calls med",
  "MCP calls med",
];

function pooledRow(model: string, setup: StudyConfig["setups"][number], c: Cell) {
  const selfChecks = `${formatStat(c.selfChecksMedian)} (0 in ${c.selfChecksZero})`;
  return row([
    model,
    setup.id,
    c.n,
    `${c.pass}/${c.n}`,
    `${c.hygiene}/${c.n}`,
    `${formatStat(c.fidelityMedian)} (${c.fidelityRange})`,
    formatStat(c.xAlignedMedian),
    formatStat(c.variantsMedian),
    formatStat(c.pixelDiffMedian),
    c.axeWorse,
    formatStat(c.costMedian),
    formatStat(c.secondsMedian),
    setup.selfCheck ? selfChecks : "–",
    setup.mcpServers ? formatStat(c.mcpCallsMedian) : "–",
  ]);
}

/** p to two significant figures, without scientific notation. */
export const formatP = (p: number) => p.toPrecision(2);

/** A difference in pass rate in percentage points, signed: "+37". */
const points = (x: number) => `${x >= 0 ? "+" : ""}${Math.round(100 * x)}`;

/** The pooled difference in pass rate with its 95% interval: "+37 (+19 to +51)". */
function pooledDifference(c: ComparisonResult) {
  const g = c.groups.find((group) => group.group === "pooled")!;
  const { difference, low, high } = rateDifference(g.passes, g.n, g.baselinePasses, g.baselineN);
  return `${points(difference)} (${points(low)} to ${points(high)})`;
}

function comparisonTable(config: StudyConfig, comparisons: ComparisonResult[]) {
  const groups = [...config.models.map((m) => m.id), "pooled"];
  return [
    "## Comparisons (Fisher's exact test, two-sided)",
    "",
    "The last column is the pooled difference in pass rate, in percentage points, with a 95% " +
      "confidence interval (Newcombe's hybrid score method).",
    "",
    row(["Comparison", ...groups, "pooled difference (95% CI)"]),
    divider(groups.length + 2),
    ...comparisons.map((c) =>
      row([
        `${c.setup} vs ${c.baseline}`,
        ...c.groups.map(
          (g) => `${g.passes}/${g.n} vs ${g.baselinePasses}/${g.baselineN}, p = ${formatP(g.p)}`,
        ),
        pooledDifference(c),
      ]),
    ),
  ];
}

/** results/summary.md. Everything above the comparisons matches the v1.0 summary byte for byte. */
export function summaryMarkdown(
  config: StudyConfig,
  runs: ScoredRun[],
  cells: Map<string, Cell>,
  comparisons: ComparisonResult[],
): string {
  const threshold = formatFloat(config.passThreshold);
  const out = [
    "# Results",
    "",
    `Runs scored: ${runs.length}. Pass = builds AND hygiene-clean AND fidelity >= ${threshold} AND axe <= reference.`,
    "",
    "## By model and setup (all tasks pooled)",
    "",
    row(POOLED_COLUMNS),
    divider(POOLED_COLUMNS.length),
  ];
  for (const { id: model } of config.models) {
    for (const setup of config.setups) {
      const cell = cells.get(`${model}/${setup.id}`);
      if (cell) out.push(pooledRow(model, setup, cell));
    }
  }

  const columns = config.models.flatMap((m) =>
    config.setups.map((s) => ({ model: m.id, setup: s.id })),
  );
  out.push(
    "",
    "## By task (pass count per model × setup)",
    "",
    row(["Task", ...columns.map((c) => `${c.model} ${c.setup}`)]),
    divider(columns.length + 1),
  );
  for (const page of config.pages) {
    const cellsOfPage = columns.map(({ model, setup }) => {
      const group = runs.filter(
        (r) => r.key.page === page && r.key.model === model && r.key.setup === setup,
      );
      const passed = group.filter((r) => r.pass).length;
      const fidelity = formatStat(medianStat(group.map((r) => r.fidelity)));
      return group.length ? `${passed}/${group.length} · ${fidelity}` : "–";
    });
    out.push(row([page, ...cellsOfPage]));
  }

  const totalCost = runs.reduce((sum, r) => sum + (r.score.costUsd || 0), 0);
  out.push(
    "",
    "Cell format: passes/runs · median fidelity.",
    "",
    `Total API-equivalent cost of scored runs: $${formatFixed(totalCost, 2)}`,
    "",
    ...comparisonTable(config, comparisons),
  );
  return `${out.join("\n")}\n`;
}

const tallyCells = (t: Tally) => [`${t.better} / ${t.worse} / ${t.tied}`, formatP(t.p)];

/** The section after the comparisons: the same comparisons with pages as the unit. */
export function pagesMarkdown(config: StudyConfig, analysis: PageAnalysis): string {
  const setups = config.setups.map((s) => s.id);
  const out = [
    "## Pages as the unit",
    "",
    `Runs of the same page tend to agree: in ${analysis.unanimous} of ${analysis.groups} page × model × setup groups, every run passed or every run failed. ` +
      "Fisher's test above treats every run as independent, so it describes these pages. " +
      "Counting pages instead asks how consistently each effect held from page to page " +
      `(two-sided sign test, ties left out). With ${analysis.pageCount} pages the smallest possible p is ${formatP(analysis.smallestPageP)}.`,
    "",
    row([
      "Comparison",
      "Page × model cells better / worse / tied",
      "p",
      "Pages better / worse / tied (models pooled)",
      "p",
    ]),
    divider(5),
    ...analysis.comparisons.map((c) =>
      row([`${c.setup} vs ${c.baseline}`, ...tallyCells(c.cells), ...tallyCells(c.pages)]),
    ),
    "",
    "Passes per page, models pooled:",
    "",
    row(["Page", ...setups]),
    divider(setups.length + 1),
    ...analysis.passes.map(({ page, bySetup }) =>
      row([page, ...bySetup.map(({ passes, n }) => (n ? `${passes}/${n}` : "–"))]),
    ),
  ];
  return `${out.join("\n")}\n`;
}

/** The section after the page-level one, when results/widths.json exists. */
export function widthsMarkdown(config: StudyConfig, analysis: WidthsAnalysis): string {
  const groups = [...config.models.map((m) => m.id), "pooled"];
  const { check } = analysis;
  const unmeasured = check.unmeasured
    ? ` ${check.unmeasured} ${check.unmeasured === 1 ? "run" : "runs"} could not be measured at some width and count as failing there.`
    : "";
  const out = [
    "## Other viewport widths",
    "",
    `The agent saw the design and its own page at ${STUDY_WIDTH}px only. \`ds-fidelity widths\` builds every page again and measures it at other widths, ` +
      "against the human-written page measured at the same width; builds, hygiene and axe stay as scored. " +
      `Measured again at ${STUDY_WIDTH}px, ${check.matches} of ${check.compared} runs got exactly their stored fidelity.${unmeasured}`,
    "",
    row(["Width", "Comparison", ...groups]),
    divider(groups.length + 2),
  ];
  for (const { width, comparisons } of analysis.byWidth) {
    for (const c of comparisons) {
      out.push(
        row([
          `${width}px`,
          `${c.setup} vs ${c.baseline}`,
          ...c.groups.map(
            (g) => `${g.passes}/${g.n} vs ${g.baselinePasses}/${g.baselineN}, p = ${formatP(g.p)}`,
          ),
        ]),
      );
    }
  }
  return `${out.join("\n")}\n`;
}

/** Pooled cells keyed "model/setup", in table order; empty groups are left out. */
export function pooledCells(config: StudyConfig, runs: ScoredRun[]): Map<string, Cell> {
  const cells = new Map<string, Cell>();
  for (const { id: model } of config.models) {
    for (const { id: setup } of config.setups) {
      const group = runs.filter((r) => r.key.model === model && r.key.setup === setup);
      if (group.length) cells.set(`${model}/${setup}`, summarizeCell(group));
    }
  }
  return cells;
}
