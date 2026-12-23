import { existsSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CLI_PATH } from "../cli-path.js";
import { UsageError, parseCommandArgs, parsePositiveInt, type Command } from "../command.js";
import { execQuietly } from "../exec.js";
import { forEachConcurrently } from "../pool.js";
import { readWidthLayouts, type WidthLayouts } from "../render/types.js";
import { loadScoredRuns } from "../report/load.js";
import { widthsMarkdown } from "../report/markdown.js";
import { STUDY_WIDTH, compareAtWidths, scoreWidths } from "../report/widths.js";
import { readScore } from "../score/record.js";
import { displayPath, resultFile, runDir } from "../study/paths.js";
import { runId } from "../study/runs.js";
import { CONFIG_OPTION, loadStudy, selectRuns } from "./shared.js";

const DEFAULT_WIDTHS = "1024,1440";
/** one build plus a browser per width */
const MEASURE_TIMEOUT_MS = 600_000;

/** "1024,1440" → [1024, 1440]: whole numbers of px, sorted, each once. */
export function parseWidths(value: string): number[] {
  const widths = value.split(",").map((w) => Number(w.trim()));
  if (!widths.length || widths.some((w) => !Number.isInteger(w) || w < 320 || w > 3840)) {
    throw new UsageError("--widths takes widths in px between 320 and 3840, e.g. 1024,1440");
  }
  return [...new Set(widths)].sort((a, b) => a - b);
}

/** Measures in a child process, as score renders, so a hung build or browser is killed. */
async function measureInChild(
  workspace: string,
  page: string,
  outPrefix: string,
  widths: number[],
): Promise<WidthLayouts | null> {
  const file = `${outPrefix}.layouts.json`;
  rmSync(file, { force: true });
  const args = [CLI_PATH, "render", workspace, page, outPrefix, "--widths", widths.join(",")];
  await execQuietly(process.execPath, args, { timeoutMs: MEASURE_TIMEOUT_MS });
  return existsSync(file) ? readWidthLayouts(file) : null;
}

export const widthsCommand: Command = {
  name: "widths",
  summary: `Score fidelity again at viewport widths the agent never saw (default ${DEFAULT_WIDTHS})`,
  usage: "widths [run-id...] [--widths <px,px,...>] [--concurrency <n>] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      widths: { type: "string", default: DEFAULT_WIDTHS },
      concurrency: { type: "string" },
    });
    const { config, paths } = loadStudy(values.config);
    // the study's own width too, to check the new measurements against the stored scores
    const widths = parseWidths(`${values.widths},${STUDY_WIDTH}`);
    const concurrency = parsePositiveInt(values.concurrency, "--concurrency", 1);
    if (!existsSync(paths.reference)) {
      console.error(
        `No reference copy at ${displayPath(paths, paths.reference)}. Run fetch first.`,
      );
      return 1;
    }
    const outDir = path.join(paths.studyWork, "widths");

    // the human-written pages share one workspace, so one at a time
    const reference: Record<string, WidthLayouts> = {};
    for (const page of config.pages) {
      const layouts = await measureInChild(
        paths.reference,
        page,
        path.join(outDir, "reference", page),
        widths,
      );
      if (!layouts?.build || widths.some((w) => !layouts.layouts[w])) {
        console.error(`Could not measure the human-written ${page} at every width.`);
        return 1;
      }
      reference[page] = layouts;
      console.log(`measured reference ${page}`);
    }

    // with no IDs: every scored run that has a workspace
    const keys = selectRuns(config, positionals).filter((key) => {
      const id = runId(key);
      const scored = existsSync(resultFile(paths, id, ".score.json"));
      return scored && (positionals.length > 0 || existsSync(runDir(paths, id)));
    });
    const measured: { id: string; page: string; layouts: WidthLayouts | null }[] = [];
    await forEachConcurrently(keys, concurrency, async (key) => {
      const id = runId(key);
      const wrotePage = readScore(resultFile(paths, id, ".score.json")).fileExists;
      const layouts = wrotePage
        ? await measureInChild(runDir(paths, id), key.page, path.join(outDir, "runs", id), widths)
        : null;
      measured.push({ id, page: key.page, layouts });
      console.log(JSON.stringify({ id, measured: Object.keys(layouts?.layouts ?? {}) }));
    });

    const file = scoreWidths(widths, reference, measured);
    writeFileSync(path.join(paths.results, "widths.json"), JSON.stringify(file, null, 1));
    const runs = loadScoredRuns(config, paths);
    console.log(`\n${widthsMarkdown(config, compareAtWidths(config, runs, file))}`);
  },
};
