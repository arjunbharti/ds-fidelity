import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseCommandArgs, parsePositiveInt, type Command } from "../command.js";
import { forEachConcurrently } from "../pool.js";
import { referenceScores } from "../score/reference-score.js";
import { scoreRun } from "../score/score-run.js";
import { resultFile, runDir } from "../study/paths.js";
import { runId } from "../study/runs.js";
import { CONFIG_OPTION, loadStudy, selectRuns, type Study } from "./shared.js";

function scoreReference({ config, paths }: Study) {
  const scores = referenceScores(config, paths);
  writeFileSync(path.join(paths.results, "reference.score.json"), JSON.stringify(scores, null, 2));
  console.log(JSON.stringify(scores, null, 1));
}

export const scoreCommand: Command = {
  name: "score",
  summary: "Score runs: build, type errors, hygiene, fidelity, pixel diff and accessibility",
  usage: "score [run-id...] [--reuse-renders] [--concurrency <n>] [--reference] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      "reuse-renders": { type: "boolean" },
      concurrency: { type: "string" },
      reference: { type: "boolean" },
    });
    const study = loadStudy(values.config);
    mkdirSync(study.paths.results, { recursive: true });
    if (values.reference) return scoreReference(study);

    const concurrency = parsePositiveInt(values.concurrency, "--concurrency", 1);
    // with no IDs: every run that has a workspace
    const runs = selectRuns(study.config, positionals).filter(
      (key) => positionals.length > 0 || existsSync(runDir(study.paths, runId(key))),
    );
    await forEachConcurrently(runs, concurrency, async (key) => {
      const score = await scoreRun(study.paths, key, { reuseRender: !!values["reuse-renders"] });
      writeFileSync(
        resultFile(study.paths, score.id, ".score.json"),
        JSON.stringify(score, null, 2),
      );
      const f = score.fileExists ? score.fidelity : null;
      const line = score.fileExists
        ? {
            id: score.id,
            builds: score.builds,
            hygiene: score.hygiene,
            sdsShare: score.sdsShare,
            axe: score.axeTotal,
            visual: score.visual?.mismatchPct,
            fid: f?.score,
            x: f?.xAligned,
            typo: f?.typography,
            lv: f?.layoutVariants,
            cv: f?.componentVariants,
          }
        : { id: score.id };
      console.log(JSON.stringify(line));
    });
  },
};
