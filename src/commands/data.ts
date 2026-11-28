import { UsageError, parseCommandArgs, type Command } from "../command.js";
import { extractArchive, hasResults, missingFiles, readArchive } from "../data/results-archive.js";
import { displayPath } from "../study/paths.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

export const dataCommand: Command = {
  name: "data",
  summary: "Extract a released results archive into results/",
  usage: "data <archive.tar.gz> [--force] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      force: { type: "boolean" },
    });
    const [archive] = positionals;
    if (positionals.length !== 1 || !archive) throw new UsageError("expected one archive file");
    const { config, paths } = loadStudy(values.config);
    if (hasResults(paths.results) && !values.force) {
      console.error(
        `${displayPath(paths, paths.results)} is not empty; pass --force to overwrite.`,
      );
      return 1;
    }
    const entries = readArchive(archive);
    extractArchive(entries, paths.root);
    const missing = missingFiles(config, entries);
    console.log(`Extracted ${entries.length} files into ${displayPath(paths, paths.results)}.`);
    if (missing.length) {
      console.warn(
        `The archive is incomplete: ${missing.length} files missing (${missing[0]}, ...).`,
      );
    }
  },
};
