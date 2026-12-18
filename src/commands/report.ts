import { writeFileSync } from "node:fs";
import path from "node:path";
import { parseCommandArgs, type Command } from "../command.js";
import { compareSetups } from "../report/comparisons.js";
import { loadScoredRuns } from "../report/load.js";
import { pagesMarkdown, pooledCells, summaryMarkdown, widthsMarkdown } from "../report/markdown.js";
import { comparePages } from "../report/pages.js";
import { compareAtWidths, readWidthsFile } from "../report/widths.js";
import { cellJson } from "../report/summary.js";
import { displayPath } from "../study/paths.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

export const reportCommand: Command = {
  name: "report",
  summary:
    "Tabulate the scored runs: pass rates, medians, Fisher's exact tests and page-level sign tests",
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
    const sections = [
      summaryMarkdown(config, runs, cells, compareSetups(config, runs)),
      pagesMarkdown(config, comparePages(config, runs)),
    ];
    const widths = readWidthsFile(path.join(paths.results, "widths.json"));
    if (widths) sections.push(widthsMarkdown(config, compareAtWidths(config, runs, widths)));
    const markdown = sections.join("\n");
    const json = Object.fromEntries([...cells].map(([key, cell]) => [key, cellJson(cell)]));
    writeFileSync(path.join(paths.results, "summary.md"), markdown);
    writeFileSync(path.join(paths.results, "summary.json"), JSON.stringify(json, null, 1));
    console.log(markdown);
  },
};
