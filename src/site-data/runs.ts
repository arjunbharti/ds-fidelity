import type { ScoredRun } from "../report/load.js";
import { roundHalfEven } from "../report/python-format.js";
import { findSetup, type StudyConfig } from "../study/config.js";
import { fillLink, type SiteContent } from "./content.js";
import { issuesOf, type Issue } from "./issues.js";
import { lookNotes, type LookNote } from "./look-notes.js";

/** One run as the site shows it (runs.json). */
export interface SiteRun {
  id: string;
  task: string;
  setup: string;
  model: string;
  rep: number;
  pass: boolean;
  builds: boolean;
  clean: boolean;
  fidelity: {
    score: number;
    text: number | null;
    x: number | null;
    y: number | null;
    type: number | null;
    variants: number | null;
  };
  axe: { run: number | null; ref: number; ids: string[] };
  pixelDiffPct: number | null;
  costUsd: number | null;
  seconds: number | null;
  turns: number | null;
  selfChecks: number | null;
  mcpCalls: number | null;
  issues: Issue[];
  lookNotes: LookNote[];
  codeUrl: string;
  /** null for runs without an event log */
  logUrl: string | null;
  img: string;
}

/** A run that never wrote its page scored 0 on the checks the report counts, and has no others. */
function subScores(run: ScoredRun): SiteRun["fidelity"] {
  const f = run.score.fileExists ? run.score.fidelity : null;
  const missing = !run.score.fileExists;
  return {
    score: roundHalfEven(run.fidelity, 3),
    text: f?.textRecall ?? null,
    x: f?.xAligned ?? (missing ? 0 : null),
    y: f?.yAligned ?? null,
    type: f?.typography ?? (missing ? 0 : null),
    variants: f?.componentVariants ?? (missing ? 0 : null),
  };
}

export function siteRun(
  config: StudyConfig,
  content: SiteContent,
  run: ScoredRun,
  hasLog: boolean,
): SiteRun {
  const { score, key, id } = run;
  const setup = findSetup(config, key.setup);
  const full = score.fileExists ? score : null;
  const link = (template: string) =>
    fillLink(template, { repo: content.repository, id, page: key.page });
  return {
    id,
    task: key.page,
    setup: key.setup,
    model: key.model,
    rep: key.rep,
    pass: run.pass,
    builds: run.builds,
    clean: run.hygiene,
    fidelity: subScores(run),
    axe: { run: full?.axeTotal ?? null, ref: full?.axeRefTotal ?? 0, ids: full?.axeIds ?? [] },
    pixelDiffPct: full?.visual?.mismatchPct ?? null,
    costUsd: score.costUsd ?? null,
    seconds: score.seconds ?? null,
    turns: score.turns ?? null,
    selfChecks: setup.selfCheck ? (run.stream?.previewOk ?? null) : null,
    mcpCalls: setup.mcpServers ? (run.stream?.mcpOk ?? null) : null,
    issues: issuesOf(score, run.fidelity, config.passThreshold),
    lookNotes: lookNotes(full?.fidelity?.notes ?? []),
    codeUrl: link(content.links.code),
    logUrl: hasLog ? link(content.links.log) : null,
    img: `img/runs/${id}`,
  };
}

/** The order the site lists runs in: page, setup, model, repetition. */
export function siteOrder(config: StudyConfig) {
  const setups = config.setups.map((s) => s.id);
  const models = config.models.map((m) => m.id);
  return (a: SiteRun, b: SiteRun) =>
    config.pages.indexOf(a.task) - config.pages.indexOf(b.task) ||
    setups.indexOf(a.setup) - setups.indexOf(b.setup) ||
    models.indexOf(a.model) - models.indexOf(b.model) ||
    a.rep - b.rep;
}
