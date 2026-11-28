import { spawn } from "node:child_process";
import { closeSync, existsSync, openSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { constants } from "node:os";
import { readJson, isObject } from "../json.js";
import { findSetup, type StudyConfig } from "../study/config.js";
import { resultFile, runDir, type StudyPaths } from "../study/paths.js";
import { runId, type RunKey } from "../study/runs.js";
import { claudeArgs } from "./claude-args.js";
import { buildPrompt } from "./prompt.js";
import { summarizeStream } from "./stream.js";

/** A run is done once the agent has reported a result that is not an error. */
export function isFinished(paths: StudyPaths, id: string): boolean {
  const file = resultFile(paths, id, ".claude.json");
  if (!existsSync(file) || statSync(file).size === 0) return false;
  try {
    const result = readJson(file);
    return isObject(result) && !result.is_error;
  } catch {
    return false;
  }
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

/** Like a shell's $?: a run killed by a signal exits with 128 + its number. */
function exitStatus(code: number | null, signal: NodeJS.Signals | null): number {
  return code ?? 128 + (signal ? constants.signals[signal] : 0);
}

function spawnClaude(args: string[], cwd: string, stdoutFile: string, stderrFile: string) {
  const stdout = openSync(stdoutFile, "w");
  const stderr = openSync(stderrFile, "w");
  return new Promise<number>((resolve, reject) => {
    const child = spawn("claude", args, { cwd, stdio: ["ignore", stdout, stderr] });
    child.on("error", reject);
    child.on("close", (code, signal) => resolve(exitStatus(code, signal)));
  }).finally(() => {
    closeSync(stdout);
    closeSync(stderr);
  });
}

/**
 * One headless Claude Code attempt in the run's workspace. Writes the event stream, stderr, the
 * final result, tool-call counts and the wall-clock time to results/.
 */
export async function runAgent(
  config: StudyConfig,
  paths: StudyPaths,
  briefs: Map<string, string>,
  key: RunKey,
): Promise<{ exit: number; seconds: number }> {
  const id = runId(key);
  const setup = findSetup(config, key.setup);
  const prompt = buildPrompt(config, setup, key.page, briefs.get(key.page)!);
  const stream = resultFile(paths, id, ".stream.jsonl");
  const start = nowSeconds();
  const exit = await spawnClaude(
    claudeArgs(config, setup, key.model, prompt),
    runDir(paths, id),
    stream,
    resultFile(paths, id, ".claude.err"),
  );
  const { result, toolCalls } = summarizeStream(readFileSync(stream, "utf8"));
  writeFileSync(resultFile(paths, id, ".claude.json"), JSON.stringify(result));
  writeFileSync(resultFile(paths, id, ".tools.json"), JSON.stringify(toolCalls, null, 1));
  const seconds = nowSeconds() - start;
  writeFileSync(resultFile(paths, id, ".meta.json"), `${JSON.stringify({ id, exit, seconds })}\n`);
  return { exit, seconds };
}
