import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { asObject, asNumber, readJson } from "../json.js";
import { readRender } from "../render/types.js";
import { compareSetups } from "../report/comparisons.js";
import { loadScoredRuns } from "../report/load.js";
import { pooledCells } from "../report/markdown.js";
import type { StudyConfig } from "../study/config.js";
import { pageFile, resultFile, type StudyPaths } from "../study/paths.js";
import { allRuns } from "../study/runs.js";
import { loadContent } from "./content.js";
import { copyStreamLogs } from "./logs.js";
import { buildFacts } from "./facts.js";
import { runMarks, type RunMarks } from "./marks.js";
import { pngSize } from "./png-size.js";
import { siteOrder, siteRun, type SiteRun } from "./runs.js";

/** The published summary and these runs must agree on every pass count. */
function checkAgainstSummary(paths: StudyPaths, runs: SiteRun[]) {
  const file = path.join(paths.results, "summary.json");
  if (!existsSync(file)) return;
  for (const [key, cell] of Object.entries(asObject(readJson(file), file))) {
    const [model, setup] = key.split("/");
    const got = runs.filter((r) => r.model === model && r.setup === setup && r.pass).length;
    const want = asNumber(asObject(cell, key).pass, `${key}.pass`);
    if (got !== want) throw new Error(`${key}: ${got} passes, summary.json says ${want}`);
  }
}

/** Every code link must name a file in this repository, so none can break once published. */
function checkCodeLinks(paths: StudyPaths, repository: string, runs: SiteRun[]) {
  const prefix = `${repository}/blob/main/`;
  for (const run of runs) {
    const file = run.codeUrl.startsWith(prefix) ? run.codeUrl.slice(prefix.length) : null;
    if (!file || !existsSync(path.join(paths.root, file))) {
      throw new Error(`${run.id}: the code link ${run.codeUrl} is not a file in this repository`);
    }
  }
}

/** Per-run difference marks; they must reproduce the run's stored fidelity sub-scores exactly. */
function marksFor(config: StudyConfig, paths: StudyPaths, runs: SiteRun[]) {
  const refs = new Map(
    config.pages.map((p) => [p, readRender(pageFile(paths, p, ".render.json")).layout!]),
  );
  const marks: Record<string, RunMarks | Record<string, { docHeight: number }>> = {};
  for (const run of runs) {
    const ref = refs.get(run.task)!;
    const file = resultFile(paths, run.id, ".render.json");
    const layout = existsSync(file) ? readRender(file).layout : undefined;
    const { marks: runMarksOf, counts } = runMarks(ref, layout);
    if (layout) {
      const n = Math.max(1, ref.texts.length);
      for (const check of ["text", "x", "y", "type"] as const) {
        const stored = run.fidelity[check];
        if (stored !== null && +(counts[check] / n).toFixed(3) !== stored) {
          throw new Error(`${run.id}: ${check} marks give ${counts[check]}/${n}, stored ${stored}`);
        }
      }
    }
    marks[run.id] = runMarksOf;
  }
  marks._reference = Object.fromEntries(
    config.pages.map((p) => [p, { docHeight: refs.get(p)!.docHeight }]),
  );
  return marks;
}

function imageSizes(config: StudyConfig, paths: StudyPaths, runs: SiteRun[]) {
  const sizes: Record<string, [number, number]> = {};
  for (const run of runs) {
    const png = resultFile(paths, run.id, ".png");
    if (existsSync(png)) sizes[`runs/${run.id}`] = pngSize(png);
  }
  for (const page of config.pages) sizes[`tasks/${page}`] = pngSize(pageFile(paths, page, ".png"));
  return sizes;
}

/**
 * Writes runs.json, facts.json, images.json and marks/<run>.json for the results site, and copies
 * the runs' event logs next to them.
 */
export function buildSiteData(
  config: StudyConfig,
  paths: StudyPaths,
  contentFile: string,
  outDir: string,
  logsDir: string,
) {
  const content = loadContent(contentFile);
  const scored = loadScoredRuns(config, paths);
  const expected = allRuns(config).length;
  if (scored.length !== expected) {
    throw new Error(`the site needs every run scored: found ${scored.length} of ${expected}`);
  }
  const logs = copyStreamLogs(
    paths,
    scored.map((r) => r.id),
    logsDir,
  );
  const runs = scored
    .map((r) => siteRun(config, content, r, logs.has(r.id)))
    .sort(siteOrder(config));
  checkAgainstSummary(paths, runs);
  checkCodeLinks(paths, content.repository, runs);
  const facts = buildFacts({
    config,
    paths,
    content,
    runs,
    cells: pooledCells(config, scored),
    comparisons: compareSetups(config, scored),
  });

  mkdirSync(path.join(outDir, "marks"), { recursive: true });
  writeFileSync(path.join(outDir, "runs.json"), JSON.stringify({ runs }));
  writeFileSync(path.join(outDir, "facts.json"), JSON.stringify(facts, null, 1));
  writeFileSync(path.join(outDir, "images.json"), JSON.stringify(imageSizes(config, paths, runs)));
  for (const [id, marks] of Object.entries(marksFor(config, paths, runs))) {
    writeFileSync(path.join(outDir, "marks", `${id}.json`), JSON.stringify(marks));
  }
  return { runs: runs.length, logs: logs.size, pooled: facts.pooled };
}
