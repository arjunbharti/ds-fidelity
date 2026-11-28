import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { parseCommandArgs, type Command } from "../command.js";
import { privacyLeaks } from "../data/privacy.js";
import { collectResults, missingFiles, packArchive } from "../data/results-archive.js";
import { displayPath } from "../study/paths.js";
import { allRuns } from "../study/runs.js";
import { CONFIG_OPTION, loadStudy } from "./shared.js";

function gitEmail(): string {
  try {
    return execFileSync("git", ["config", "user.email"], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

export const packCommand: Command = {
  name: "pack",
  summary: "Bundle a results folder into a release archive, refusing incomplete or private data",
  usage: "pack [results-dir] [--out <file>] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      out: { type: "string" },
    });
    const { config, paths } = loadStudy(values.config);
    const resultsDir = path.resolve(positionals[0] ?? paths.results);
    const study = path.basename(path.dirname(paths.configFile));
    const out = path.resolve(
      values.out ??
        path.join("release", `ds-fidelity-${study}-${allRuns(config).length}-runs.tar.gz`),
    );

    const entries = collectResults(resultsDir);
    const missing = missingFiles(config, entries);
    if (missing.length) {
      console.error(
        `Incomplete results: ${missing.length} files missing, e.g. ${missing.slice(0, 3).join(", ")}`,
      );
      return 1;
    }
    const leaks = privacyLeaks(entries, [homedir(), gitEmail()]);
    if (leaks.length) {
      console.error(`Refusing to pack private data:\n  ${leaks.slice(0, 10).join("\n  ")}`);
      return 1;
    }
    mkdirSync(path.dirname(out), { recursive: true });
    const archive = packArchive(entries);
    writeFileSync(out, archive);
    const mb = (archive.length / 1e6).toFixed(1);
    console.log(`Wrote ${displayPath(paths, out)}: ${entries.length} files, ${mb} MB.`);
  },
};
