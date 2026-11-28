import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { CLI_PATH } from "../cli-path.js";
import { execQuietly } from "../exec.js";
import { isObject, readJson } from "../json.js";
import { readRender, type RenderResult } from "../render/types.js";
import { LIBRARY_FILE, componentFile } from "../sds.js";
import { pageFile, resultFile, runDir, type StudyPaths } from "../study/paths.js";
import { runId, type RunKey } from "../study/runs.js";
import { changedFiles } from "./changed-files.js";
import { fidelity } from "./fidelity.js";
import { addHardcodedValues, hardcodedValues } from "./hardcoded-values.js";
import { isHygieneClean } from "./hygiene.js";
import { pixelDiff } from "./pixel-diff.js";
import type { FullScore, ScoreRecord } from "./record.js";
import { analyzeTsx } from "./tsx-usage.js";
import { typeErrors } from "./typecheck.js";

const RENDER_TIMEOUT_MS = 300_000;

export interface ScoreOptions {
  /** score against the run's existing render files instead of rendering it again */
  reuseRender: boolean;
}

/** The agent's own account of the run: turns, cost and whether it ended in an error. */
function agentResult(paths: StudyPaths, id: string) {
  const file = resultFile(paths, id, ".claude.json");
  if (!existsSync(file)) return {};
  try {
    const result = readJson(file);
    if (!isObject(result)) throw new Error("not an object");
    return {
      turns: result.num_turns as number | undefined,
      costUsd: result.total_cost_usd as number | undefined,
      agentError: result.is_error as boolean | undefined,
    };
  } catch {
    return { agentError: true };
  }
}

function wallClockSeconds(paths: StudyPaths, id: string): number | undefined {
  const file = resultFile(paths, id, ".meta.json");
  if (!existsSync(file)) return undefined;
  const meta = readJson(file);
  return isObject(meta) ? (meta.seconds as number | undefined) : undefined;
}

/** Renders in a child process, so a hung build or browser is killed and the run still scores. */
async function renderInChild(workspace: string, page: string, outPrefix: string) {
  await execQuietly(process.execPath, [CLI_PATH, "render", workspace, page, outPrefix], {
    timeoutMs: RENDER_TIMEOUT_MS,
  });
}

function codeFacts(paths: StudyPaths, workspace: string, key: RunKey) {
  const target = componentFile(key.page);
  const changed = changedFiles(paths.reference, workspace, target);
  const tsx = readFileSync(path.join(workspace, target), "utf8");
  const usage = analyzeTsx(path.join(workspace, target), tsx);
  const values = [...changed.added, ...changed.modified]
    .filter((file) => /\.(css|scss)$/.test(file))
    .map((file) => hardcodedValues(readFileSync(path.join(workspace, file), "utf8"), true))
    .reduce(addHardcodedValues, hardcodedValues(tsx, false));
  const ownComponent = (name: string) => name !== key.page;
  return {
    changed,
    libraryEdits: changed.modified.filter((file) => LIBRARY_FILE.test(file)).length,
    sdsElements: usage.sdsElements,
    intrinsicElements: usage.intrinsicElements,
    sdsShare: +(
      usage.sdsElements / Math.max(1, usage.sdsElements + usage.intrinsicElements)
    ).toFixed(3),
    bypassed: usage.bypassed,
    bypassedTags: usage.bypassedTags,
    customComponents: usage.localComponents.filter(ownComponent),
    customElements: usage.customElements,
    styleProps: usage.styleProps,
    forbiddenImports: usage.forbiddenImports,
    hardcoded: values.hardcoded,
    hardcodedSamples: values.samples,
    tokenRefs: values.tokens,
    newCssFiles: changed.added.filter((file) => /\.css$/.test(file)).length,
    newComponentFiles: changed.added.filter((file) => /\.tsx$/.test(file)).length,
    helperComponents: usage.helperComponents.filter(ownComponent),
  };
}

function renderFacts(render: RenderResult | null, reference: RenderResult) {
  return {
    viteBuild: !!render?.build.ok,
    pageErrors: render?.pageErrors?.length ?? null,
    axeSerious: render?.axe?.seriousOrCritical ?? null,
    axeTotal: render?.axe?.total ?? null,
    axeRefTotal: reference.axe!.total,
    axeIds: render?.axe?.violations.map((v) => v.id) ?? [],
  };
}

export async function scoreRun(
  paths: StudyPaths,
  key: RunKey,
  options: ScoreOptions,
): Promise<ScoreRecord> {
  const id = runId(key);
  const workspace = runDir(paths, id);
  const header = {
    id,
    task: key.page,
    cond: key.setup,
    model: key.model,
    rep: key.rep,
    ...agentResult(paths, id),
    seconds: wallClockSeconds(paths, id),
  };
  if (!existsSync(path.join(workspace, componentFile(key.page)))) {
    return { ...header, fileExists: false };
  }

  const { helperComponents, ...code } = codeFacts(paths, workspace, key);
  const tsc = await typeErrors(workspace, componentFile(key.page));
  const outPrefix = path.join(paths.results, id);
  if (!options.reuseRender) await renderInChild(workspace, key.page, outPrefix);
  const renderFile = `${outPrefix}.render.json`;
  const render = existsSync(renderFile) ? readRender(renderFile) : null;
  const reference = readRender(pageFile(paths, key.page, ".render.json"));
  const rendered = renderFacts(render, reference);
  const builds = rendered.viteBuild && tsc.inTarget === 0 && rendered.pageErrors === 0;
  const hygiene = builds && isHygieneClean(code);
  return {
    ...header,
    fileExists: true,
    ...code,
    tsc,
    ...rendered,
    visual: pixelDiff(pageFile(paths, key.page, ".png"), `${outPrefix}.png`),
    fidelity: render?.layout && reference.layout ? fidelity(reference.layout, render.layout) : null,
    builds,
    hygiene,
    // a run without an axe result is never clean
    clean: hygiene && (rendered.axeTotal ?? 99) <= rendered.axeRefTotal,
    // last, so score files stay byte-identical with the published data, where it was added later
    helperComponents,
  } satisfies FullScore;
}
