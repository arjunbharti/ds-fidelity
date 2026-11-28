import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { isFinished, runAgent } from "../agent/run-agent.js";
import { parseCommandArgs, parsePositiveInt, type Command } from "../command.js";
import { forEachConcurrently } from "../pool.js";
import { loadBriefs } from "../study/briefs.js";
import { runDir } from "../study/paths.js";
import { runId } from "../study/runs.js";
import { CONFIG_OPTION, loadStudy, selectRuns } from "./shared.js";

/** The installed Claude Code version, or null when `claude` is not on the PATH. */
function claudeVersion(): string | null {
  try {
    return execFileSync("claude", ["--version"], { encoding: "utf8" }).trim();
  } catch {
    return null;
  }
}

export const runCommand: Command = {
  name: "run",
  summary: "Run headless Claude Code in each workspace; finished runs are skipped",
  usage: "run [run-id...] [--concurrency <n>] [--config <file>]",
  async run(args) {
    const { values, positionals } = parseCommandArgs(args, {
      ...CONFIG_OPTION,
      concurrency: { type: "string" },
    });
    const concurrency = parsePositiveInt(values.concurrency, "--concurrency", 1);
    const { config, paths } = loadStudy(values.config);
    const runs = selectRuns(config, positionals);
    const missing = runs.map(runId).filter((id) => !existsSync(runDir(paths, id)));
    if (missing.length) {
      console.error(
        `No workspace for ${missing.length} runs (${missing[0]}, ...). Run setup first.`,
      );
      return 1;
    }
    const version = claudeVersion();
    if (!version) {
      console.error("Claude Code (`claude`) is not installed or not on the PATH.");
      return 1;
    }
    const studied = /\d+\.\d+\.\d+/.exec(config.agent)?.[0];
    if (studied && !version.includes(studied)) {
      console.warn(`The study used Claude Code ${studied}; this machine has ${version}.`);
    }
    const briefs = loadBriefs(paths.briefs, config);
    mkdirSync(paths.results, { recursive: true });
    await forEachConcurrently(runs, concurrency, async (key) => {
      const id = runId(key);
      if (isFinished(paths, id)) return console.log(`skip ${id} (done)`);
      const { exit, seconds } = await runAgent(config, paths, briefs, key);
      console.log(`done ${id} exit=${exit} ${seconds}s`);
    });
  },
};
