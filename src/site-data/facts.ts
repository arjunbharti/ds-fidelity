import { readFileSync } from "node:fs";
import path from "node:path";
import type { ComparisonResult } from "../report/comparisons.js";
import { roundHalfEven } from "../report/python-format.js";
import type { Cell } from "../report/summary.js";
import { fisherExact } from "../stats/fisher.js";
import { median } from "../stats/median.js";
import type { StudyConfig } from "../study/config.js";
import type { StudyPaths } from "../study/paths.js";
import type { SiteContent } from "./content.js";
import type { SiteRun } from "./runs.js";

/** Decimal places a number is written with: 0.013 has 3, 6e-05 has 5. */
function decimalPlaces(x: number): number {
  const [mantissa = "", exponent = "0"] = x.toExponential().split("e");
  return Math.max(0, (mantissa.split(".")[1] ?? "").length - Number(exponent));
}

/** A reported p-value must be the exact one rounded to the places it is written with (at least 2). */
function checkReported(name: string, reported: number, exact: number) {
  const tolerance = 0.5 * 10 ** -Math.max(2, decimalPlaces(reported)) + 1e-12;
  if (Math.abs(reported - exact) > tolerance) {
    throw new Error(`${name}: the content says p = ${reported}, the data gives ${exact}`);
  }
}

function reportedPValues(content: SiteContent, comparisons: ComparisonResult[]) {
  for (const [id, groups] of Object.entries(content.pValues)) {
    if (typeof groups === "string") continue;
    const comparison = comparisons.find((c) => c.id === id);
    if (!comparison) throw new Error(`pValues.${id}: no such comparison in the study config`);
    for (const [group, reported] of Object.entries(groups)) {
      const exact = comparison.groups.find((g) => g.group === group)?.p;
      if (exact === undefined) throw new Error(`pValues.${id}.${group}: no such group`);
      checkReported(`pValues.${id}.${group}`, reported, exact);
    }
  }
  return content.pValues;
}

/** Excerpts quoted on the site must appear in the agent's file, line for line. */
function checkExcerpt(
  paths: StudyPaths,
  excerpt: { run: string; files: { path: string; code: string }[] },
) {
  const lines = (text: string) => text.split("\n").map((l) => l.trim());
  for (const { path: rel, code } of excerpt.files) {
    const file = path.join(paths.code, excerpt.run, rel);
    const have = lines(readFileSync(file, "utf8"));
    const want = lines(code);
    const found = have.some((_, i) => want.every((line, j) => have[i + j] === line));
    if (!found) throw new Error(`excerpt not found in results/code/${excerpt.run}/${rel}`);
  }
}

function checkPassRule(passRule: string[], threshold: number) {
  if (!passRule.some((line) => line.includes(threshold.toFixed(2)))) {
    throw new Error(`the pass rule text does not mention the threshold ${threshold.toFixed(2)}`);
  }
}

interface FactsInput {
  config: StudyConfig;
  paths: StudyPaths;
  content: SiteContent;
  runs: SiteRun[];
  cells: Map<string, Cell>;
  comparisons: ComparisonResult[];
}

const comparisonById = (comparisons: ComparisonResult[], id: string) => {
  const c = comparisons.find((x) => x.id === id);
  if (!c) throw new Error(`the study config has no "${id}" comparison`);
  return c;
};

/** Median fidelity, cost and time of the self-check against its baseline, per model. */
function selfCheckFindings({ config, runs, cells, comparisons }: FactsInput) {
  const { setup, baseline } = comparisonById(comparisons, "selfCheckVsRules");
  const group = (model: string, s: string) =>
    runs.filter((r) => r.model === model && r.setup === s);
  const perModel = (value: (rs: SiteRun[]) => number) =>
    Object.fromEntries(
      config.models.map((m) => [m.id, [value(group(m.id, baseline)), value(group(m.id, setup))]]),
    );
  const secondsRange = (s: string) => {
    const seconds = config.models.map((m) => cells.get(`${m.id}/${s}`)!.secondsMedian!.value);
    return `${Math.round(Math.min(...seconds))}–${Math.round(Math.max(...seconds))} s`;
  };
  const selfChecks = runs.filter((r) => r.setup === setup).map((r) => r.selfChecks ?? 0);
  return {
    fidelityMedian: perModel((rs) => median(rs.map((r) => r.fidelity.score))),
    costUsd: perModel((rs) => roundHalfEven(median(rs.map((r) => r.costUsd ?? 0)), 2)),
    seconds: `${secondsRange(setup)} vs ${secondsRange(baseline)}`,
    medianRenders: median(selfChecks),
  };
}

/** Hygiene-clean runs without and with the rules file, for one model. */
function rulesHygieneFindings({ content, cells, comparisons }: FactsInput) {
  const { setup, baseline } = comparisonById(comparisons, "rulesVsBare");
  const { model, p } = content.rulesHygiene;
  const without = cells.get(`${model}/${baseline}`)!;
  const withRules = cells.get(`${model}/${setup}`)!;
  checkReported(
    "rulesHygiene.p",
    p,
    fisherExact(withRules.hygiene, withRules.n, without.hygiene, without.n),
  );
  return { [model]: [without.hygiene, without.n, withRules.hygiene, withRules.n], p };
}

/** facts.json: everything the site says about the study, computed or checked against the runs. */
export function buildFacts(input: FactsInput) {
  const { config, paths, content, runs, cells, comparisons } = input;
  checkPassRule(content.passRule, config.passThreshold);
  const faqs = content.findings.faqs as Record<string, unknown>;
  for (const name of ["hackExcerpt", "dsWayExcerpt"]) {
    checkExcerpt(paths, faqs[name] as Parameters<typeof checkExcerpt>[1]);
  }
  const ds = config.designSystem;
  const bySetup = (fn: (s: StudyConfig["setups"][number]) => unknown) =>
    Object.fromEntries(config.setups.map((s) => [s.id, fn(s)]));
  const passesOf = (rs: SiteRun[]) => rs.filter((r) => r.pass).length;
  const repo = content.repository;
  return {
    title: config.question,
    designSystem: {
      name: ds.name,
      by: ds.by,
      license: ds.license,
      url: ds.url,
      commit: ds.commit.slice(0, 7),
    },
    agent: config.agent,
    models: Object.fromEntries(config.models.map((m) => [m.id, m.label])),
    tasks: config.pages,
    setups: config.setups.map((s) => s.id),
    setupLabels: bySetup((s) => s.label),
    setupDescriptions: bySetup((s) => s.description),
    runsPerCell: config.reps,
    totalRuns: runs.length,
    costUsdTotal: roundHalfEven(
      runs.reduce((sum, r) => sum + (r.costUsd ?? 0), 0),
      2,
    ),
    pooled: bySetup((s) => {
      const rs = runs.filter((r) => r.setup === s.id);
      return { pass: passesOf(rs), n: rs.length };
    }),
    cells: Object.fromEntries(
      [...cells].map(([key, c]) => [
        key,
        {
          pass: c.pass,
          n: c.n,
          clean: c.hygiene,
          fidelityMedian: c.fidelityMedian?.value ?? null,
          costMedianUsd: c.costMedian?.value ?? null,
          secondsMedian: c.secondsMedian?.value ?? null,
        },
      ]),
    ),
    pValues: reportedPValues(content, comparisons),
    passRule: content.passRule,
    findings: {
      selfCheck: selfCheckFindings(input),
      rulesHygiene: rulesHygieneFindings(input),
      faqs,
      examples: content.findings.examples,
      opusVsSonnet: {
        ...Object.fromEntries(
          config.models.map((m) => [m.id, passesOf(runs.filter((r) => r.model === m.id))]),
        ),
        n: runs.filter((r) => r.model === config.models[0]!.id).length,
      },
      tagContrast: content.findings.tagContrast,
    },
    caveats: content.caveats,
    repo,
    writeup: content.links.writeup.replace("{repo}", repo),
    taskImg: Object.fromEntries(config.pages.map((p) => [p, `img/tasks/${p}`])),
  };
}
