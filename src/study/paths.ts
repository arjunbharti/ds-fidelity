import path from "node:path";

export const DEFAULT_CONFIG = "study/sds/config.json";

/**
 * Where everything lives. Study inputs sit next to the config file; everything the CLI generates
 * goes under work/ (checkouts and run workspaces) and results/ (per-run output), relative to the
 * directory the CLI runs in.
 */
export interface StudyPaths {
  root: string;
  configFile: string;
  briefs: string;
  /** reference screenshots and renders, one pair per page */
  pages: string;
  /** the files each agent wrote, one folder per run, committed with the study */
  agentCode: string;
  patches: string;
  work: string;
  /** pristine design system checkout, cloned into every run workspace */
  sds: string;
  /** a second pristine copy: renders the human-written pages and is the baseline for file changes */
  reference: string;
  /** the design system upgraded to Storybook 10, for setups that use the Storybook MCP server */
  storybook: string;
  runs: string;
  results: string;
  /** the files each agent wrote, per run */
  code: string;
}

export function studyPaths(configFile: string, root = process.cwd()): StudyPaths {
  const config = path.resolve(root, configFile);
  const studyDir = path.dirname(config);
  const work = path.join(root, "work");
  const results = path.join(root, "results");
  return {
    root,
    configFile: config,
    briefs: path.join(studyDir, "briefs.json"),
    pages: path.join(studyDir, "pages"),
    agentCode: path.join(studyDir, "runs"),
    patches: path.join(studyDir, "patches"),
    work,
    sds: path.join(work, "sds"),
    reference: path.join(work, "reference"),
    storybook: path.join(work, "sds-storybook10"),
    runs: path.join(work, "runs"),
    results,
    code: path.join(results, "code"),
  };
}

export const runDir = (paths: StudyPaths, id: string) => path.join(paths.runs, id);

/** results/<id><suffix>, e.g. resultFile(paths, id, ".score.json") */
export const resultFile = (paths: StudyPaths, id: string, suffix: string) =>
  path.join(paths.results, `${id}${suffix}`);

/** <study>/pages/<page><suffix>, e.g. pageFile(paths, "FAQs", ".png") */
export const pageFile = (paths: StudyPaths, page: string, suffix: string) =>
  path.join(paths.pages, `${page}${suffix}`);

/** The path as the CLI prints and records it: relative to where it runs, so no home folder leaks. */
export const displayPath = (paths: StudyPaths, file: string) =>
  `./${path.relative(paths.root, file)}`;
