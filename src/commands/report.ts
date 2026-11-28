import { writeFileSync } from "node:fs";
import path from "node:path";
import { parseCommandArgs, type Command } from "../command.js";
import { compareSetups } from "../report/comparisons.js";
import { loadScoredRuns } from "../report/load.js";
import { pooledCells, summaryMarkdown } from "../report/markdown.js";
import { cellJson } from "../report/summary.js";
import { displayPath } from "../study/paths.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

export const reportCommand: Command = {
  name: "report",
  summary: "Tabulate the scored runs: pass rates, medians and Fisher's exact tests",
  usage: "report [--config <file>]",
  async run(args) {
    const { values } = parseCommandArgs(args, CONFIG_OPTION);
    const { config, paths } = loadStudy(values.config);
    const runs = loadScoredRuns(config, paths);
    if (!runs.length) {
      console.error(`No score files in ${displayPath(paths, paths.results)}.`);
      return 1;
    }
    const cells = pooledCells(config, runs);
    const markdown = summaryMarkdown(config, runs, cells, compareSetups(config, runs));
    const json = Object.fromEntries([...cells].map(([key, cell]) => [key, cellJson(cell)]));
    writeFileSync(path.join(paths.results, "summary.md"), markdown);
    writeFileSync(path.join(paths.results, "summary.json"), JSON.stringify(json, null, 1));
    console.log(markdown);
  },
};
